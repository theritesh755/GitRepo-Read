import express from "express";
import dbConnect from "./config/db";
import dotenv from "dotenv";
dotenv.config();
import { Request,Response } from "express";
import helmet from "helmet";
import cors from "cors";

const app = express();

app.use(helmet());
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({extended:true}));
dbConnect();

app.get("/", (req:Request, res:Response)=>{
    res.send("Server is Running");
})


export default app;
