import AppError from "../utils/AppError";

import { randomUUID } from "node:crypto";
import { cloneRepository } from "../utils/gitClone";
import loadRepository from "../utils/loadRepo";

interface IndexingServiceInput{
    repolink: string;
    userId: string;
}

export const indexingService = async(data: IndexingServiceInput)=>{
    const {repolink, userId}  = data;

    const cryptoId = randomUUID();
    const folderName = `repo-${cryptoId}`;
    const repoPath = `./workspace/${folderName}`;

    try{
        await cloneRepository(repolink, repoPath);

        const documents = await loadRepository(repoPath)
        console.log("Documents Length:", documents.length);
    }catch(error){
        console.log(error);
    }
}
