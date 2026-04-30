import express from "express";  
import { connectDB } from './DB/connection.js'
import { messageRouter, userRouter, authRouter } from "./modules/index.js";
import { redisConnect } from "./DB/redis.connection.js";
import "dotenv/config";
import cors from "cors";
import helmet from "helmet";

const app = express()
const port = 3000

await connectDB()

app.use(cors("http://localhost:8081")) 
app.use("/uploads", express.static("uploads")); 
app.use(helmet())
app.use(express.json()) 
await redisConnect();


app.use('/user', userRouter)
app.use('/auth', authRouter)
app.use('/message', messageRouter)
app.use('/', (req, res, next)=>{
    return res.send(`<h1>Hello</h1>`)
})



// global error handle middleware 
app.use((error, req, res, next) => {
    if (error.message == "jwt expired") error.message = "token expired, please login again"
        
    return res.status(error.cause || 500)
    .json({ 
        message: error.message, 
        details : error.details?.length ==0 ? undefined:error.details,  
        stack: error.stack, 
        success: false
    })
})

app.listen(port, ()=>{
    console.log(`run on port ${port}`)
})