import {Request, Response, NextFunction} from "express";
import jwt from "jsonwebtoken";

export const isLogin = async (req:Request, res:Response, next:NextFunction)=>{

    try{
        const token = req.headers.authorization;

        if(!token || !token.startsWith("Bearer")){
            return res.status(403).json({
                message:"Token is Missing",
                success:false
            }) 
        }

        const authToken = token.split(" ")[1];

        const JWT_SECRET = process.env.JWT_SECRET;
        if(!JWT_SECRET){
            return res.status(403).json({
                success:true,
                message: "Jwt Secret is missing"
            })
        }

        const decode = jwt.verify(authToken, JWT_SECRET);
        req.user = decode;
        next();

    }catch(error){
        console.log(error);
        return res.status(403).json({
            success:false,
            message:"Invalid Token or Token Expired"
        })
    }
}