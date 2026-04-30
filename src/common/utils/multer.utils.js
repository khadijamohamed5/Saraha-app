import multer, { diskStorage } from "multer";
import fs from "node:fs"
import { BadRequestException } from "./error.utils.js";


export const fileUpload =(allowType = ["image/png", "image/jpeg", "image/gif"]) =>{
    return multer({

        fileFilter : (req, file, cb) =>{
            if(!allowType.includes(file.mimetype)){
                return cb(new BadRequestException("invalid file format! 😡"), false)
            }
            cb(null, true)
        },

        //limits : { fileSize : 500000},

        storage : diskStorage({
            destination : (req, file, cb)=>{
                const folder = req.user ? 
                `uploads/${req.user._id}`  
                : `uploads/${req.params.receiverId}/messages` 
                if(!fs.existsSync(folder)){
                    fs.mkdirSync(folder, { recursive : true }) 
                }
                cb(null, folder)
            },
            filename : (req, file, cb) =>{ 
                console.log({ file })
                cb(null, Date.now() + Math.random() + "__" + file.originalname) 
            },
        }),
    });
};