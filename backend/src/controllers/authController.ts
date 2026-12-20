import {Request, Response, NextFunction} from "express";
import AppError from "../utils/AppError";
import { apiSuccessResponse } from "../types/authType";
import { signupService } from "../services/authService";
import { loginService } from "../services/authService";
export const signupController = async(req:Request, res:Response, next:NextFunction):Promise<void>=>{
    try{
        const {email, fullname, password, confirmpassword} = req.body;
        console.log("Request Body:", req.body);

        if(!email || !fullname || !password ||!confirmpassword){
            throw new AppError("Please Fill all the Input Fields", 400);
        }

        if(password != confirmpassword){
            throw new AppError("Password and ConfirmPassword Not Matched", 400);
        }

        const signupServiceCall = await signupService({fullname,email,password});

        res.status(201).json({
            success:true,
            message:"User created Successfully",
            data:signupServiceCall
        } as apiSuccessResponse<typeof signupServiceCall>)

    }catch(error){
        console.log(error);
        next(error);
    }
}

export const loginController = async(req:Request, res:Response, next:NextFunction):Promise<void>=>{
    try{
        const {email, password} = req.body;

        if(!email || !password){
            throw new AppError("Email and Password Required", 400)
        }

        const loginServiceCall = await loginService({email, password});

        res.status(200).json({
            success:true,
            message:"Login succesfull",
            data:loginServiceCall
        }as apiSuccessResponse<typeof loginServiceCall>)

    }catch(error){
        console.log(error);
        next(error);
    }
}