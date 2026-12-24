import { Request, Response, NextFunction } from "express";
import AppError from "../utils/AppError";
import { indexingService } from "../services/repoService";
import { apiSuccessResponse } from "../types/authType";
import { queryService, getAllRepoSessionService, getAllMessagesService } from "../services/repoService";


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


export const queryController = async(req:Request, res:Response, next:NextFunction)=>{
    try{
        const {userId, question, indexName} = req.body;

        if(!userId || !question || !indexName){
            throw new AppError("Please give input", 400);
        }

        const queryServiceCall = await queryService({userId, question, indexName});

        res.status(200).json({
            success:true,
            message:"Repo Message genrated Succesfully",
            data: queryServiceCall,
        } as apiSuccessResponse<typeof queryServiceCall>)

    }catch(error){
        console.log("Error in Query Contoller", error);
        next(error);
    }
}


export const getAllRepoSessionController = async (req:Request, res:Response, next:NextFunction)=>{
    try{
         // GET requests have no body, so read userId from the auth token (if your
        // middleware sets it) or from the query string (?userId=...)
        const userId = (req as any).user?.userId || (typeof req.query.userId === "string" ? req.query.userId:undefined);

        if(!userId){
            throw new AppError("User id is Required", 400);
        }

        const getAllRepoSessionServiceCall = await getAllRepoSessionService({userId});

        res.status(200).json({
            success:true,
            message:"All Repo Session fetched Succesfully",
            data: getAllRepoSessionServiceCall
        } as apiSuccessResponse <typeof getAllRepoSessionServiceCall>);
    }catch(error){
        next(error);
    }
}


export const getAllRepoMessagesController = async(req:Request, res:Response, next:NextFunction)=>{
    try{
        const {repoSessionId} = req.query;

        if(!repoSessionId || typeof repoSessionId !== "string"){
            throw new AppError("Repo Session ID is required", 400);
        }

        const messages = await getAllMessagesService({
            repoSessionId
        });

        res.status(200).json({
            success: true,
            message: "Sucessfully fetched all Repo Messages",
            data: messages
        }as apiSuccessResponse<typeof messages>);

    }catch(error){
        next(error);
    }
}