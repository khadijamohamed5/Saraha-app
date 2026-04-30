import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

export async function connectDB(){
    await mongoose.connect(process.env.DB_URL)
    .then(()=>{
        console.log(" DB connected successfully")
    })
    .catch((error)=>{
        console.log(" fail to connect to DB")
    })
}




