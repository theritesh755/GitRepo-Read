import mongoose, { Document } from "mongoose";

export interface UserI extends Document {
    fullname: string;
    email: string;
    password: string;
}

const userSchema = new mongoose.Schema<UserI>({
    fullname: {
        type: String,
        trim: true,
        required: [true, "Full Name is required"]
    },
    email: {
        type: String,
        trim: true,
        unique: true,
        required: [true, "Email is required"],
        lowercase: true
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        select: false
    }
}, {
    timestamps: true
});

const User = mongoose.model<UserI>("User", userSchema);

export default User;