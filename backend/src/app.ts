import express from "express";
import dbConnect from "./config/db";
import dotenv from "dotenv";
dotenv.config();
import { Request,Response } from "express";
import helmet from "helmet";
import cors from "cors";
import authRoute from "./routes/authRoute";
import repoRoute from "./routes/repoRoute";


const app = express();

app.use(helmet());
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({extended:true}));
dbConnect();

app.use('/api/v1', authRoute);
app.use('/api/v1', repoRoute);

app.get("/", (req:Request, res:Response)=>{
    res.send("Server is Running");
})


export default app;
