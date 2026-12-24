
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { getAllRepoSessionService } from "../services/repoService";
import {RepoWorkSpace} from "../models/workSpaceModel";

const testGetAllRepoSession = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI!);
        console.log("MongoDB Connected");

        const userId = new mongoose.Types.ObjectId();

        // Create test workspace
        const workspace = await RepoWorkSpace.create({
            userId,
            // Add other required schema fields here
        });

        // Test service
        const result = await getAllRepoSessionService({ userId: userId.toString() });

        console.log("Workspace Found:", result);
        console.log("Test Passed");

        // Cleanup
        await RepoWorkSpace.deleteOne({ _id: workspace._id });

    } catch (error: any) {
        console.error("Test Failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

testGetAllRepoSession();
