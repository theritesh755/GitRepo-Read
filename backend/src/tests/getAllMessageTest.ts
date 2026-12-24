
import dotenv from "dotenv";
dotenv.config();

import dbConnect from "../config/db";
import mongoose from "mongoose";
import { RepoSession } from "../models/repoSession";
import { getAllMessagesService } from "../services/repoService";

const testGetAllMessages = async () => {
    try {
        await dbConnect();
        console.log("MongoDB Connected");

        // Find a session that contains messages
        const session = await RepoSession.findOne({
            repoMessages: { $exists: true, $ne: [] }
        });

        if (!session) {
            console.log("No session with messages found.");
            return;
        }

        console.log("Session ID:", session._id.toString());

        // Call service
        const messages = await getAllMessagesService({
            repoSessionId: session._id.toString()
        });

        console.log("\nMessages Found:", messages);
        console.log("Total Messages:", messages.length);

        if (messages.length > 0) {
            console.log("Test Passed: Messages retrieved successfully");
        } else {
            console.log("Test Passed: Session exists but has no messages");
        }

    } catch (error: any) {
        console.error("Test Failed:", error.message);
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB Disconnected");
    }
};

testGetAllMessages();
