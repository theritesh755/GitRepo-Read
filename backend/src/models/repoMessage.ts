
import mongoose, { Types } from "mongoose";

interface IRepoMessage {
    userQuestion: string;
    llmResponse: string;
    repoSessionId: Types.ObjectId;
    userId: Types.ObjectId;
}

const repoMessageSchema = new mongoose.Schema<IRepoMessage>(
    {
        userQuestion: {
            type: String,
            required: true,
            trim: true,
        },
        llmResponse: {
            type: String,
            required: true,
            trim: true,
        },
        repoSessionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "RepoSession",
            required: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

export const RepoMessage = mongoose.model<IRepoMessage>(
    "RepoMessage",
    repoMessageSchema
);
