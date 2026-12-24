import { Request, Response, NextFunction } from "express";
import AppError from "../utils/AppError";
import { indexingService } from "../services/repoService";

export const indexingController = async(
    req: Request,
    res: Response,
    next: NextFunction
):Promise<void> =>{
    try{
        const { repositoryLink , userId} = req.body;
        const repolink = repositoryLink.trim();

        if(!repolink || !userId){
            throw new AppError("Please provide repo link and userId", 400);
        }
        if(!repolink.startsWith("https://github.com/") || !repolink.endsWith(".git")){
            throw new AppError("Invalid RepoLink", 400);
        }

        const indexingServiceCall = await indexingService({repolink, userId});

        res.status(201).json({
            success:true,
            message:"Repository cloned successfully",
            data:indexingServiceCall
        })
    }catch(error){
        console.log(error);
        next(error);
    }
}