
import dotenv from "dotenv";
import mongoose from "mongoose";
dotenv.config();

import { queryService } from "../services/repoService";
import dbConnect from "../config/db";

const testQueryService = async () => {
    try {
        await dbConnect();

        const userId = "6b1cf10b446b3a5c98f1d17e";
        const indexName = "repo-8ec8201a-27ca-4b38-9e0f-938f8a0200d6";

        console.log("[TEST] Starting repository query test...");

        const result = await queryService({
            userId,
            indexName,
            question: "Explain the folder structure of this repository.",
        });

        console.log("\n[TEST] Query successful!");
        console.log("Question:", result.userQuestion);
        console.log("Response:", result.llmResponse);
        console.log("Message ID:", result._id);

    } catch (error) {
        console.error("[TEST] Query failed:", error);
    } finally {
        await mongoose.disconnect();
    }
};

testQueryService();
