import { OAuth2Client } from "google-auth-library";
import { userRepository } from "../../DB/models/user/user.repository.js";
import { BadRequestException, ConflictException, SYS_MESSAGE ,SYS_ROLE, UnAuthorizedException, compare, encryption, generateTokens, hash, sendMail, verifyToken } from "../../common/index.js";
import { checkUserExist, createUser } from "../user/user.service.js";
import { redisClient } from "../../DB/redis.connection.js";
import { generateOTPTemplate } from "../../common/utils/emailTemplate.js";
import dotenv from "dotenv";

dotenv.config(); 

export const sendOTP = async (body)=>{
    const { email } = body;
    const otpDoc = await redisClient.exists(`login_otp_${email}`)
    if(otpDoc) throw new BadRequestException("OTP still valid")

    // create otp 
    const otp = Math.floor(100000 + Math.random() * 900000);  
    await redisClient.set(`login_otp_${email}`, otp, {EX : 4 * 60 })
    
    await sendMail({
        to : email,
        subject : "verify your email",
        html : generateOTPTemplate(otp, "Account Verification")
    })
    return otp;
}

export const enable2FA = async (user) => {
    const otp = Math.floor(100000 + Math.random() * 900000);

    await redisClient.set(`2fa_otp_${user.email}`, otp, { EX: 300 });
    
    await sendMail({
        to: user.email,
        subject: "2FA OTP",
        html: generateOTPTemplate(otp, "2FA Security Code")
    });
    

    return true;
};

export const confirmEnable2FA = async (user, otp) => {
    const storedOtp = await redisClient.get(`2fa_otp_${user.email}`);
    if (!storedOtp) throw new BadRequestException("expired otp!");
    
    if (otp != storedOtp) throw new BadRequestException("wrong otp!");
    
    await userRepository.update(
        { _id: user._id },
        { twoStepVerification: true }
    );
    
    await redisClient.del(`2fa_otp_${user.email}`);
    await redisClient.del(`2fa_enable_${user.email}`);
    
    return true;
};

export const signup = async (body)=>{
    const { email, phoneNumber } = body;
    const userExist = await checkUserExist({
        $or : [
            { email : { $eq : email, $exists : true, $ne : null }},
            { phoneNumber : { $eq : phoneNumber, $exists : true, $ne : null }}
        ]
    });
    if (userExist) throw new ConflictException(SYS_MESSAGE.user.alreadyExist)

    body.role = SYS_ROLE.user; // admin/user -->> admin 
    body.password = await hash(body.password)  

    if(body.phoneNumber){
        body.phoneNumber = encryption(body.phoneNumber)
    }

    await redisClient.set(email, JSON.stringify(body), { EX : 2 * 24 * 60 * 60 }) 

    const otp = Math.floor(100000 + Math.random() * 900000);
    await redisClient.set(`signup_otp_${email}`, otp, { EX: 4 * 60 });
    
    await sendMail({
        to: email,
        subject: "verify account",
        html: generateOTPTemplate(otp, "Account Verification")
    });

    return { success : true ,message: "OTP sent for verification" };
}

export const login = async (body)=>{
    const { email, password } = body;

    const userExist = await checkUserExist({
        email : { $eq : email, $exists : true, $ne : null}
    })

    if (!userExist) throw new BadRequestException("invalid credentials");

    const key = `login_fail_${userExist._id}`;
    const isBanned = await redisClient.get(key);

    if (isBanned === "banned") {
        throw new BadRequestException("Account is temporarily banned. Try again later.");
    }
    const match = await compare(password, userExist.password);
    
    if (!match) {
        const attempts = await redisClient.incr(key); 
        if (attempts === 1) {
            await redisClient.expire(key, 300); 
        }
        if (attempts >= 5) {
            await redisClient.set(key, "banned", { EX: 300 });
            throw new BadRequestException("Too many wrong tries to login. Account banned for 5 minutes.");
        }
    
        throw new BadRequestException(`wrong password!`);
    }
    await redisClient.del(key);

    if (userExist.twoStepVerification) {

        await sendOTP({ email: userExist.email });

        await redisClient.set(
            `login_session_${userExist.email}`,
            JSON.stringify({ userId: userExist._id }),
            { EX: 300 }
        );
    
        return { message: "OTP sent", twoStepRequired: true };
    }

    const { accessToken, refreshToken } = generateTokens({ sub : userExist._id , role : userExist.role})

    await redisClient.set(`refreshToken:${userExist._id}`, refreshToken)
    return { accessToken, refreshToken}

}

export const confirmLogin = async (email, otp) => {
    const storedOtp = await redisClient.get(`login_otp_${email}`);
    if (!storedOtp) throw new BadRequestException("expired otp!");

    if (otp != storedOtp) throw new BadRequestException("wrong otp!");

    const session = await redisClient.get(`login_session_${email}`);
    if (!session) throw new BadRequestException("session expired");

    const { userId } = JSON.parse(session);

    const user = await userRepository.getOne({ _id: userId });

    const { accessToken, refreshToken } = generateTokens({
        sub: user._id,
        role: user.role
    });

    await redisClient.set(`refreshToken:${user._id}`, refreshToken, { EX: 30 * 24 * 60 * 60 });

    await redisClient.del(`login_otp_${email}`);
    await redisClient.del(`login_session_${email}`);

    return { accessToken, refreshToken };
};

export const verifyAccount = async (body)=>{
    const { otp, email } = body;
    const otpDoc = await redisClient.get(`signup_otp_${email}`)
    if(!otpDoc) throw new BadRequestException("expired otp!")
    if(otp != otpDoc){
        throw new BadRequestException("wrong otp!")
    }

    let data = await redisClient.get(email);
    if (!data) throw new BadRequestException("expired or invalid signup session");
    await userRepository.create(JSON.parse(data)) 

    await redisClient.del(email)
    await redisClient.del(`signup_otp_${email}`);
    return true
}

export const logoutFromAllDevices = async (user)=>{
    await userRepository.update(
        { _id : user._id },
        { credentialsUpdatedAt : Date.now()}
    )
    return true; 
}

export const logoutSpecificDevice = async (tokenPayload, user)=>{
    await redisClient.set(
        `bl_${tokenPayload.jti}`, 
        tokenPayload.jti, 
        { EX : Math.floor(new Date(tokenPayload.exp * 1000).getTime() - Date.now() /1000)} ) // option

}


async function googleVerifyToken(idToken){
    const client = new OAuth2Client( 
        "737561576958-uq7tvion07j3p6emc1vo95fl89l32kru.apps.googleusercontent.com",
    )
    const ticket = await client.verifyIdToken({ idToken })
    return ticket.getPayload();
}

export const signupWithGoogle = async (idToken) => {
    const payload = await googleVerifyToken(idToken);
    if (payload.email_verified == false){
        throw new BadRequestException("refused email from google")
    }
    const user = await checkUserExist({ email :payload.email })

    if(!user){
        const createdUser = await createUser({
            email : payload.email,
            profilePic : payload.picture,
            userName : payload.name,
            isEmailVerified : true,
            provider : "google",
        })
        return generateTokens({
            sub : createdUser._id,
            role : createdUser.role,
            provider : createdUser.provider
        })
    }    
    return generateTokens({
        sub : user._id,
        role : user.role,
        provider : user.provider
    })
}

export const refreshTokenService = async (authorization) =>{
    const payload = verifyToken(
        authorization,
        process.env.JWT_REFRESH_SECRET
    )
    const cashedRefreshToken = await redisClient.get(
        `refreshToken:${payload.sub}` // {userExist._id} == {payload.sub} 
    )
    if(cashedRefreshToken != authorization){
        await logoutFromAllDevices({ _id : payload.sub})
        await redisClient.del(`refreshToken:${payload.sub}`)
        throw new UnAuthorizedException("you are not authorized")
    }

    delete payload.iat;
    delete payload.exp;
    const { accessToken, refreshToken } = generateTokens(payload)
    await redisClient.set(`refreshToken:${payload.sub}`, refreshToken)
    return { accessToken, refreshToken }
    
}

export const updatePassword = async (user, body) => {
    const { oldPassword, newPassword } = body;

    const userExist = await userRepository.getOne({ _id: user._id });

    const isMatch = await compare(oldPassword, userExist.password);
    if (!isMatch) throw new BadRequestException("old password is incorrect");

    const hashed = await hash(newPassword);

    await userRepository.update(
        { _id: user._id },
        {
            password: hashed,
            credentialsUpdatedAt: Date.now()
        }
    );
    // logout all sessions (important)
    await redisClient.del(`refreshToken:${user._id}`);

    return true;
};

export const sendForgetPasswordOTP = async (email) => {
    const user = await checkUserExist({ email });
    if (!user) throw new BadRequestException("user not found");

    const otp = Math.floor(100000 + Math.random() * 900000);

    await redisClient.set(`forget_password_otp_${email}`, otp, { EX: 4 * 60 });

    await sendMail({
        to: email,
        subject: "Reset Password OTP",
        html: generateOTPTemplate(otp, "Forget Password")
    });
    return true;
};

export const resetPassword = async (body) => {
    const { email, otp, newPassword } = body;

    const storedOtp = await redisClient.get(`forget_password_otp_${email}`);
    if (!storedOtp) throw new BadRequestException("expired otp");

    if (otp != storedOtp) throw new BadRequestException("wrong otp");

    const user = await checkUserExist({ email });
    if (!user) throw new BadRequestException("user not found");

    const hashed = await hash(newPassword);

    await userRepository.update(
        { email },
        {
            password: hashed,
            credentialsUpdatedAt: Date.now()
        }
    );

    await redisClient.del(`forget_otp_${email}`);

    // logout all sessions
    await redisClient.del(`refreshToken:${user._id}`);

    return true;
};