
import AppError from "../utils/AppError";
import { randomUUID } from "node:crypto";
import path from "node:path";
import fs from "node:fs/promises";
import { GoogleGenAI } from "@google/genai";


import { cloneRepository } from "../utils/gitClone";
import loadRepository from "../utils/loadRepo";
import { createPineconeIndex } from "../utils/pinecone";

import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import { RepoWorkSpace } from "../models/workSpaceModel";


interface IndexingServiceInput {
    repolink: string;
    userId: string;
}

interface IndexingServiceResult {
    success: boolean;
    message: string;
    repositoryId: string;
    indexName: string;
    totalDocuments: number;
    totalChunks: number;
}

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const PINECONE_API_KEY = process.env.PINECONE_API_KEY;

if (!GEMINI_API_KEY) {
    throw new AppError("Gemini API key is missing", 500);
}

if (!PINECONE_API_KEY) {
    throw new AppError("Pinecone API key is missing", 500);
}

const pinecone = new Pinecone({
    apiKey: PINECONE_API_KEY,
});

const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: GEMINI_API_KEY,
    model: "gemini-embedding-2",
});

const ai = new GoogleGenAI({
    apiKey: GEMINI_API_KEY
});

const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
});

export const indexingService = async (
    data: IndexingServiceInput
): Promise<IndexingServiceResult> => {

    const { repolink, userId } = data;

    if (!repolink || !userId) {
        throw new AppError("Repository URL and user ID are required", 400);
    }

    const repositoryId = randomUUID();
    const folderName = `repo-${repositoryId}`;
    const workspacePath = path.resolve("workspace");
    const repoPath = path.join(workspacePath, folderName);

    let indexCreated = false;

    try {
        console.log(`[Indexing] Starting repository indexing: ${repositoryId}`);

        // 1. Clone repository
        await fs.mkdir(workspacePath, { recursive: true });
        await cloneRepository(repolink, repoPath);

        // 2. Load repository documents
        const documents = await loadRepository(repoPath);

        if (!documents.length) {
            throw new AppError(
                "No supported files found in repository",
                400
            );
        }

        console.log(`[Indexing] Documents loaded: ${documents.length}`);

        // 3. Split documents into chunks
        const chunks = await splitter.splitDocuments(documents);

        if (!chunks.length) {
            throw new AppError(
                "No content chunks generated from repository",
                400
            );
        }

        // 4. Add repository metadata to every chunk
        const enrichedChunks = chunks.map((chunk) => ({
            ...chunk,
            metadata: {
                ...chunk.metadata,
                repositoryId,
                userId,
                repoUrl: repolink,
            },
        }));

        console.log(`[Indexing] Total chunks: ${enrichedChunks.length}`);

        // 5. Create Pinecone index
        await createPineconeIndex(folderName);
        indexCreated = true;

        // 6. Get Pinecone index
        const index = pinecone.Index(folderName);

        // 7. Generate embeddings and store vectors
        await PineconeStore.fromDocuments(
            enrichedChunks,
            embeddings,
            {
                pineconeIndex: index,
                maxConcurrency: 5,
            }
        );

        console.log(`[Indexing] Repository indexed successfully: ${repositoryId}`);


        let repoWorkspace = await RepoWorkSpace.findOne({
            userId
        });

        if(!repoWorkspace){
            repoWorkspace = await RepoWorkSpace.create({
                userId
            });
        }

        const repoWorkspaceId = repoWorkspace._id;

        const response = await ai.models.generateContent({
            model: "gemini-3.1-flash-lite",
            contents:[
                {
                    role: "user",
                    parts:[{ text: repolink}]
                }
            ],
            config: {
               systemInstruction: `
                    You are an AI assistant specialized in generating GitHub repository titles.

                    Your task is to generate a concise, meaningful title (3-7 words)
                    that accurately represents the repository's purpose.

                    Rules:
                    - Analyze the repository URL and available repository information.
                    - Identify the repository's primary purpose, domain, and technology.
                    - Generate a descriptive title, not a sentence.
                    - Use natural English and Title Case.
                    - Preserve important technical terms, frameworks, and technologies.
                    - Avoid generic titles such as "GitHub Repository" or "My Project".
                    - Do not invent features or technologies.
                    - If repository information is insufficient, use its repository name.
                    - Return ONLY the title.
                    - Never include explanations, quotes, or markdown.
`
            }
        });

        const sessionName = response.text?.trim() || "Repository Chat";
        

        // 8. Return indexing result
        return {
            success: true,
            message: "Repository indexed successfully",
            repositoryId,
            indexName: folderName,
            totalDocuments: documents.length,
            totalChunks: enrichedChunks.length,
        };

    } catch (error: unknown) {

        console.error("[Indexing Error]", error);

        // Remove partially created Pinecone index
        if (indexCreated) {
            try {
                await pinecone.deleteIndex(folderName);
                console.log(`[Cleanup] Deleted index: ${folderName}`);
            } catch (cleanupError) {
                console.error("[Cleanup Error]", cleanupError);
            }
        }

        if (error instanceof AppError) {
            throw error;
        }

        throw new AppError(
            "Repository indexing failed",
            500
        );

    } finally {

        // 9. Always remove temporary cloned repository
        try {
            await fs.rm(repoPath, {
                recursive: true,
                force: true,
            });

            console.log(`[Cleanup] Repository workspace removed: ${repositoryId}`);

        } catch (cleanupError) {
            console.error("[Workspace Cleanup Error]", cleanupError);
        }
    }
};


import dotenv from "dotenv";
dotenv.config();

// import { indexingService } from "../services/indexingService";

async function testIndexingService() {
    try {
        const result = await indexingService({
            repolink: "https://github.com/expressjs/express.git",
            userId: "test-user-123",
        });

        console.log("INDEXING TEST SUCCESSFUL");
        console.log(result);

    } catch (error) {
        console.error("INDEXING TEST FAILED:", error);
    }
}

testIndexingService();