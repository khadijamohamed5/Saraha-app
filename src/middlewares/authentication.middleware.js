import { userRepository } from "../DB/models/user/user.repository.js";
import { redisClient } from "../DB/redis.connection.js";
import { verifyToken, SYS_MESSAGE, NotFoundException, BadRequestException } from "../common/index.js";
import dotenv from "dotenv";
dotenv.config();

export const isAuthenticated = async (req, res, next) =>{
    const { authorization } = req.headers;
    
    const payload = verifyToken(
        authorization, 
        process.env.JWT_ACCESS_SECRET
    )

    // if user not exist
    const user = await userRepository.getOne({ _id : payload.sub })
    if (!user) throw new NotFoundException(SYS_MESSAGE.user.notFound);

    //check if credentials is exp 
    if(new Date(user.credentialsUpdatedAt).getTime() > payload.iat * 1000){
        throw new BadRequestException("invalid token!")
    }

    // check if exist in token tabel >> so i store it to exp
    const tokenExist = await redisClient.get(`bl_${payload.jti}`) // bl >> block token logout 
    if(tokenExist) throw new BadRequestException("revoked token!")

    // inject user to get user ( send user to next (get user))
    req.payload = payload
    req.user = user;
    
    next();
}