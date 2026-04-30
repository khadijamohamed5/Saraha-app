import { Router } from "express"; 
import { checkUserExist, createUser, uploadCoverImages, getProfile, uploadProfilePic, removeProfilePic} from './user.service.js'
import { decryption } from "../../common/utils/encryption.utils.js";
import { isAuthenticated } from "../../middlewares/authentication.middleware.js";
import { fileUpload } from "../../common/index.js";
import { fileValidation } from "../../middlewares/file-validation.middleware.js";
import rateLimit from "express-rate-limit";

const userRouter = Router()

const limit = rateLimit({
    windowMS : 1 * 60 * 1000,
    limit :50,
})
userRouter.use(limit)

//create user >> 
userRouter.post("/", async (req, res, next)=>{
    try {
        const userExist = await checkUserExist({email: {$eq : req.body.email, $exists : true , $ne : null }})
        if (userExist)throw new Error( "user already exist ", { cause : 409 })
        const { insertedId } = await createUser(req.body)
        return res.status(201).json({ message : "user created successfully", success : true, data : { user : insertedId } })

    } catch (error) {
        return res.status(error.cause || 500 ).json({message : error.message, success: false})
    }
}) 

userRouter.get("/", isAuthenticated ,async (req, res, next)=>{
    const { user } = req; 

    if(user.phoneNumber){
    user.phoneNumber = decryption(user.phoneNumber);
    }
    return res.status(200).json({ 
        message : "done", 
        success : true, 
        data : { user }
    })
})

userRouter.get("/:id", isAuthenticated, async (req, res, next) => {
    const { id } = req.params;

    const user = await getProfile({ _id: id }, req.user );

    return res.status(200).json({
        message: "done",
        success: true,
        data: { user }
    });
});

userRouter.patch("/upload-profile-pic", isAuthenticated, fileUpload().single("pp"), fileValidation, async (req, res, next)=>{
    const updatedUser = await uploadProfilePic(req.user, req.file)
    return res.json({ 
        message : "profile pic uploaded",
        success : true,
        data : { updatedUser }
    })
})

userRouter.patch("/upload-cover", isAuthenticated, fileUpload().array("cover", 2), fileValidation, async (req, res, next) => {
        const updatedUser = await uploadCoverImages(req.user, req.files);

        return res.json({
            message: "cover uploaded",
            success: true,
            data: { updatedUser }
        });
    }
);

userRouter.delete("/remove-profile-pic", isAuthenticated, async (req, res, next) => {
    const updatedUser = await removeProfilePic(req.user);

    return res.json({
        message: "profile pic removed",
        success: true,
        data: { updatedUser }
    });
});

export { userRouter }