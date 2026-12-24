
import dotenv from "dotenv";
dotenv.config();
import dbConnect from "../config/db";
import mongoose from "mongoose";
import { indexingService } from "../services/repoService";

async function testIndexingService() {
    try {
        console.log("Connecting to MongoDB...");
            await dbConnect();

        console.log("MongoDB connected");

        const result = await indexingService({
            repolink: "https://github.com/github/gitignore.git",
            userId: "6b1cf10b446b3a5c98f1d17e",
        });

        console.log("\n========== INDEXING TEST SUCCESSFUL ==========");
        console.log("Session ID:", result._id);
        console.log("Session Name:", result.repoSessionName);
        console.log("Pinecone Index:", result.indexName);
        console.log("Workspace ID:", result.repoWorkspaceId);

    } catch (error) {
        console.error("\n========== INDEXING TEST FAILED ==========");
        console.error(error);

    } finally {
        await mongoose.disconnect();
        console.log("MongoDB disconnected");
    }
}

testIndexingService();
