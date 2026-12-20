import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();


const dbConnect = async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI as string);
        console.log("MongoDb Connected");
    }catch(error){
        console.log("Mongo Connection Error:",error);
        process.exit(1);
    }
}

export default dbConnect;