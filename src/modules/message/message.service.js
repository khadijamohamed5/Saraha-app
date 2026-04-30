import { messageRepository } from "../../DB/models/message/message.repository.js"
import { NotFoundException, SYS_MESSAGE } from "../../common/index.js";

export const sendMessage = async (content, files, receiverId, senderId = undefined) =>{
    let paths = []
    if(files){
        paths = files.map((file) => {
            return file.path;
        })
    }
    const createdMessage = await messageRepository.create({
        content,
        receiver: receiverId,
        attachments : paths,
        sender : senderId, // id or undefined
    });
    return createdMessage;
}


export const getSpecificMessage = async (id, userId)=>{
    const message = await messageRepository.getOne(
        { _id : id,  
            $or : [{ receiver : userId },{ sender : userId}]}, 
        {}, 
        { populate : [  
            { 
                path : "receiver", 
                select : "userName email"
            },
            { 
                path : "sender", 
                select : "userName email"
            }
        ]}) 
    if(!message) throw new NotFoundException(SYS_MESSAGE.message.notFound)
    return message;
}


export const getAllMessages = async (userId)=>{
    const messages = await messageRepository.getAll(
        {$or : [
            { receiver : userId },
            { sender : userId}
        ]}, 
        {}, 
        {   limit : 5, 
            populate : [ 
            { 
                path : "receiver", 
                select : "userName email"
            },
            { 
                path : "sender", 
                select : "userName email"
            }
        ]}) 
    if(messages.length == 0 ) throw new NotFoundException("You don't have any messages yet!")
    return messages;
}