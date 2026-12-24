import mongoose, {Schema, Types} from "mongoose";

interface RepoSessionType {
    userId: Types.ObjectId;
    repoMessages: Types.ObjectId[];
    repoWorkspaceId: Types.ObjectId;
    repoSessionName: string;
    indexName: string;
}

const repoSessionSchema = new Schema<RepoSessionType>({
    userId:{
        type: Schema.Types.ObjectId,
        ref:"User",
        required:[true, "userId is Required"]
    },

    repoMessages:[
        {
            type:Schema.Types.ObjectId,
            ref:"RepoMessage"
        }
    ],

    repoWorkspaceId:{
        type: Schema.Types.ObjectId,
        ref:"RepoWorkSpace",
        required: true
    },

    repoSessionName:{
        type:String,
        required:true
    },

    indexName:{
        type:String,
        required:true,
        unique:true
    }

},{
    timestamps:true
});

export const RepoSession = mongoose.model<RepoSessionType>("RepoSession", repoSessionSchema);