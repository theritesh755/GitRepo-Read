import fs from "node:fs/promises";
import path from "node:path";
import { Document } from "@langchain/core/documents";
import AppError from "./AppError";
import { stat } from "node:fs";
import { fileURLToPath } from "node:url";

const loadRepository = async(
    directory: string
):Promise<Document[]> =>{
    const documents: Document[] = [];

    const igonoreDirectories = [
        "node_modules",
        ".git",
        "dist",
        "build",
        ".next",
        "coverage",
        ".venv",
        "venv",
        "__pycache__",
        "vendor"
    ];

    const supportExtensions = [
        ".js", ".jsx", ".ts", ".tsx",
        ".py", ".java", ".cpp", ".c", ".h", ".hpp",
        ".cs", ".go", ".rs", ".php", ".rb",
        ".swift", ".kt", ".kts", ".dart",
        ".scala", ".lua", ".r", ".m",
        ".ex", ".exs", ".pl",
        ".sh", ".bash", ".zsh", ".ps1",
        ".sql",

        ".html", ".htm", ".css",
        ".scss", ".sass", ".less",
        ".vue", ".svelte", ".astro",

        ".json", ".jsonc", ".json5",
        ".yaml", ".yml", ".toml",
        ".xml", ".ini", ".properties",
        ".conf", ".config", ".tf", ".hcl",

        ".txt", ".md", ".mdx", ".rst",
        ".adoc", ".tex", ".csv",

        ".lock", ".gradle", ".cmake",
        ".make", ".mk", ".proto",
        ".graphql", ".gql", ".prisma",

        ".feature",
        ".ipynb"
    ];


    try{
        const entries = await fs.readdir(directory, {
            withFileTypes: true
        });

        for(const entry of entries){
            const absoultePath = path.join(directory, entry.name);

            if(entry.isDirectory() && igonoreDirectories.includes(entry.name)){
                continue;
            }

            if(entry.isDirectory()){
                const nestedDocuments = await loadRepository(absoultePath);
                documents.push(...nestedDocuments);
                continue;
            }

            if(!entry.isFile()) continue;

            const extension = path.extname(entry.name).toLocaleLowerCase();

            if(!supportExtensions.includes(extension)) continue;

            try{
                const stats = await fs.stat(absoultePath);

                //skip files larger than 1MB 
                if(stats.size > 1024 * 1024) continue;

                const content = await fs.readFile(absoultePath, "utf-8");

                if(!content.trim()) continue;

                const metadata = {
                    fileName: entry.name,
                    filePath: path.relative(directory, absoultePath)
                        .split(path.sep)
                        .join("/"),
                    extension,
                    size: stats.size,
                    totalLines: content.split("\n").length,
                    createdAt: stats.birthtime.toISOString(),
                    updatedAt: stats.mtime.toISOString()
                };

                documents.push(
                    new Document({
                        pageContent: content,
                        metadata
                    })
                );

            }catch(error: unknown){
                throw new AppError(
                    `Error reading File: ${entry.name}`, 500
                )
            }
        }

        return documents;
    }catch(error: unknown){
        if(error instanceof AppError){
            throw error;
        }

        throw new AppError("Failed to load Repository", 500);

    }
}

export default loadRepository;
