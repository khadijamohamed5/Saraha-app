import jwt from "jsonwebtoken"
import crypto from "node:crypto"
import dotenv from "dotenv";
dotenv.config();

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!JWT_ACCESS_SECRET || !JWT_REFRESH_SECRET) {
    throw new Error("FATAL ERROR: JWT secrets are missing in .env file");
}

export function signToken(payload, secret, options){
    payload.jti = crypto.randomBytes(10).toString("hex") 
    return jwt.sign(payload, secret, options);
}

export function verifyToken(token, secret){
    return jwt.verify(token, secret)
}

export function generateTokens(payload){
    const accessToken = signToken( 
        payload,
        JWT_ACCESS_SECRET,
        { expiresIn : "1h" }
    )

    const refreshToken = signToken(  
        payload,
        JWT_REFRESH_SECRET,
        { expiresIn : "1y"}
    )

    return { accessToken, refreshToken }
}