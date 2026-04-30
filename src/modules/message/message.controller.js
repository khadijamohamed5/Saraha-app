import { Router } from "express";
import { getAllMessages, getSpecificMessage, sendMessage } from "./message.service.js";
import { SYS_MESSAGE, fileUpload } from "../../common/index.js";
import { isAuthenticated } from "../../middlewares/authentication.middleware.js";
import { rateLimit } from "express-rate-limit";

export const messageRouter = Router();

const limit = rateLimit({
    windowMS : 1 * 60 * 1000,
    limit :50,
})
messageRouter.use(limit)


messageRouter.post("/:receiverId/anonymous", fileUpload().array("attachments", 2), async (req, res, next)=>{
    const { content } = req.body;
    const { receiverId } = req.params;
    const files = req.files

    const createdMessage = await sendMessage(content, files, receiverId);

    return res.status(201).json({
        message : SYS_MESSAGE.message.created,
        success : true, 
        data : { createdMessage }
    })
})


messageRouter.post("/:receiverId/public", isAuthenticated, fileUpload().array("attachments", 2), async (req, res, next)=>{
    const { content } = req.body;
    const { receiverId } = req.params;
    const files = req.files
    const sender = req.user._id
    const createdMessage = await sendMessage(content, files, receiverId, sender);

    return res.status(201).json({
        message : SYS_MESSAGE.message.created,
        success : true, 
        data : { createdMessage }
    })
})

//get getSpecificMessage
messageRouter.get("/:id", isAuthenticated , async (req, res, next)=>{ 
    const { id } = req.params;
    const userId = req.user._id
    const message = await getSpecificMessage(id, userId )
    return res.status(200).json({ message : " done" , success : true, data : { message }})
})

// get all message
messageRouter.get("/", isAuthenticated , async (req, res, next)=>{ 
    const userId = req.user._id 
    const messages = await getAllMessages(userId )
    return res.status(200).json({ message : " done" , success : true, data : { messages }})
})


