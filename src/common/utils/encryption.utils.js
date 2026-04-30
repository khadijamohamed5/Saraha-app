import crypto from "node:crypto"; //built-in module
import dotenv from "dotenv";

dotenv.config(); 

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;

if (!ENCRYPTION_KEY || ENCRYPTION_KEY.length !== 32) {
    throw new Error("FATAL ERROR: ENCRYPTION_KEY must be exactly 32 characters in .env file");
}

export function encryption(plaintext){
    const iv = crypto.randomBytes(16) 
    const cipher = crypto.createCipheriv(
        'aes-256-cbc', 
        Buffer.from(ENCRYPTION_KEY), 
        iv, 
    );

    let encryptedData = cipher.update(plaintext, "utf-8", "hex")
    encryptedData += cipher.final("hex")

    return `${iv.toString("hex")}:${encryptedData}`;
}

export function decryption(encryptedData){
    const [iv, encryptedValue] = encryptedData.split(":");
    const ivBufferLike = Buffer.from(iv, "hex");

    const decipher = crypto.createDecipheriv(
        "aes-256-cbc",
        Buffer.from(ENCRYPTION_KEY),
        ivBufferLike,
    );

    let decryptedVlaue = decipher.update(encryptedValue, "hex", "utf-8");
    decryptedVlaue += decipher.final("utf-8");
    return decryptedVlaue;
}