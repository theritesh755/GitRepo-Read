import mongoose, {Schema, Types} from "mongoose";
import User from "./UserModel";

interface repoWorkSpaceI{
    userId: Types.ObjectId,
    repoSessions:Types.ObjectId[]
}

const repoWorkSpaceSchema = new mongoose.Schema<repoWorkSpaceI>({
    userId:{
        type:Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    repoSessions:[
        {
            type:Schema.Types.ObjectId,
            ref:"RepoSession",
            required:true
        }
    ]
},{
    timestamps: true
});

export const RepoWorkSpace = mongoose.model("RepoWorkSpace", repoWorkSpaceSchema);