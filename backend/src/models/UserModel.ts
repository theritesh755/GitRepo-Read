import {time} from "console";
import mongoose, {Document} from "mongoose";

export interface userI extends Document{
    fullname: string,
    email: string,
    password: string
}

const userSchema = new mongoose.Schema({
    fullname:{
        type: String,
        trim:true,
        require:[true,"Full Name requried"]
    },
    email:{
        type:String,
        trim:true,
        unique:true,
        require: true,
        lowercase:true
    },
    password:{
        type:String,
        require:true,
        select:false
    }
},{
    timestamps:true
});

const User = mongoose.model("User", userSchema);

export default User;