import { Pinecone } from "@pinecone-database/pinecone";
import AppError from "./AppError";
import dotenv from "dotenv";
dotenv.config();


const PINECONE_API_KEY = process.env.PINECONE_API_KEY;

if(!PINECONE_API_KEY){
    throw new AppError("Pinecone API key is missing", 500);
}

const pc = new Pinecone({
    apiKey: PINECONE_API_KEY,
});

export async function createPineconeIndex(indexName: string){
    try{
        const existingIndexes = await pc.listIndexes();

        const alreadyExists = existingIndexes.indexes?.some(
            (idx) => idx.name === indexName
        );

        if(alreadyExists){
            return;
        }

        await pc.createIndex({
            name: indexName,
            dimension: 3072,
            metric: "cosine",
            spec:{
                serverless:{
                    cloud:"aws",
                    region: "us-east-1",
                },
            },
            waitUntilReady: true,
        });
        console.log(`Index ${indexName} is Ready!`);
    }catch(error){
        if(error instanceof AppError){
            throw error
        }
        throw new AppError("Error in creating PineCone Index", 500);
    }
}
