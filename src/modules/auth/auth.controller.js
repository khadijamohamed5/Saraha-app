import { Router } from "express";
import { SYS_MESSAGE } from "../../common/index.js";
import { loginSchema, signupSchema } from "./auth.validation.js";
import { isValid } from "../../middlewares/validation.middleware.js";
import { fileUpload } from "../../common/utils/multer.utils.js";
import { login, logoutFromAllDevices, logoutSpecificDevice, refreshTokenService, sendOTP, signup, signupWithGoogle, verifyAccount, confirmLogin, confirmEnable2FA , enable2FA, sendForgetPasswordOTP, resetPassword, updatePassword} from "./auth.service.js";
import { isAuthenticated } from "../../middlewares/authentication.middleware.js";

export const authRouter = Router();

authRouter.post('/signup', fileUpload().none(), isValid(signupSchema), async (req, res, next)=>{  // fileUpload().none() >> to parse the data 
    const createdUser = await signup(req.body)    
    
    return res.status(201).json({ 
        message : SYS_MESSAGE.user.created,  
        success : true, 
        data : { createdUser }
    })
})

authRouter.post("/login", fileUpload().none() ,isValid(loginSchema) ,async (req, res, next) =>{
    const result = await login(req.body);

    if (result.twoStepRequired) {
        return res.status(200).json({ 
            message: "OTP sent, please confirm login", 
            success: true, 
            twoStepRequired: true
        });
    }
    return res.status(200).json({ 
        message: "login successfully", 
        success: true, 
        data: result 
    });
});


authRouter.get("/refresh-token", async (req, res,next)=>{
    const { authorization } = req.headers;

    const {refreshToken, accessToken} = await refreshTokenService(authorization)
    return res.status(200).json({ 
        message : "token refresh successfully", 
        success :true , 
        data : { accessToken, refreshToken }
    })
})

authRouter.patch("/verify-account", async (req, res, next )=>{
    await verifyAccount(req.body)
    return res.status(200).json({ 
        message : "Email verified successfully", 
        success :true 
    })

})

authRouter.post("/confirm-login", async (req, res) => {
    const { email, otp } = req.body;

    const tokens = await confirmLogin(email, otp);

    return res.json({
        message: "login success",
        success: true,
        data: tokens
    });
});

authRouter.post("/enable-2fa", isAuthenticated, async (req, res) => {
    await enable2FA(req.user);

    return res.json({ 
        message: "OTP sent to enable 2FA", 
        success: true 
    });
});

authRouter.patch("/confirm-enable-2fa", isAuthenticated, async (req, res) => {
    const { otp } = req.body;

    await confirmEnable2FA(req.user, otp);

    return res.json({ 
        message: "2FA enabled successfully", 
        success: true 
    });
});

authRouter.post("/send-otp", async (req, res, next)=>{
    await sendOTP(req.body)
    return res.status(200).json({ 
        message : "otp sent successfully", 
        success :true 
    })
})


authRouter.patch("/logout-from-all-devices", isAuthenticated, async (req, res, next)=>{
    await logoutFromAllDevices(req.user)
    return res.status(200).json({ 
        message : "logout from all devices", 
        success :true 
    })
})

authRouter.post("/logout-specific-device", isAuthenticated, async (req, res, next)=>{
    await logoutSpecificDevice(req.payload, req.user);
    return res.status(200).json({ 
        message : "logout successfully", 
        success :true 
    })
})

authRouter.post("/signup-with-google", async(req, res, next )=>{
    const { idToken } = req.body; 
    const {accessToken, refreshToken } = await signupWithGoogle(idToken)
    return res.status(200).json({ 
        message : "login with google successfully", 
        success :true, 
        data : {accessToken, refreshToken} 
    })
})

authRouter.patch( "/update-password", isAuthenticated, async (req, res) => {
    await updatePassword(req.user, req.body);
    
    return res.json({ 
        message: "password updated successfully",
        success: true 
    });
});

authRouter.post("/forget-password", async (req, res) => {
    await sendForgetPasswordOTP(req.body.email);

    return res.json({
        message: "OTP sent",
        success: true
    });
});


authRouter.post("/reset-password", async (req, res) => {
    await resetPassword(req.body);

    return res.json({
        message: "password reset successfully",
        success: true
    });
});