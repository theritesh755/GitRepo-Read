
import User from "../models/UserModel"; 
import AppError from "../utils/AppError";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv"
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new AppError("JWT_SECRET is missing", 500);
}

export const signupService = async(data:{fullname:string, email:string, password:string})=>{
    const {fullname, email, password} = data;

    const isUserExist = await User.findOne({email});

    if(isUserExist){
        throw new AppError("User Already Exists",409);
    }

    const hash = await bcrypt.hash(password,10);

    const newUser = await User.create({
        fullname,
        email,
        password:hash
    })

    return newUser
}


export const loginService = async(data:{email:string, password:string})=>{
    const {email, password} = data;

    const user = await User.findOne({email}).select("+password");

    if(!user || !user.password){
        throw new AppError("Invalid Credentials", 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if(!isMatch){
        throw new AppError("Invalid Email or Password",401);
    }

    const token = jwt.sign(
        {userId: user._id.toString()},  
        JWT_SECRET,
        {expiresIn:"1d"}
    )

    const userDetails = user.toObject();

    
const { password: _, ...safeUserDetails } = userDetails;

    return{
        ...safeUserDetails,
        token
    }

}