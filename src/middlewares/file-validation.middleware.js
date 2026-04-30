import { fileTypeFromBuffer } from "file-type";
import fs from "fs";
import { BadRequestException } from "../common/index.js";

// Middleware to validate file type by magic number (file signatures)
export const fileValidation = async (req, res, next) => {
    const files = req.files ? req.files : (req.file ? [req.file] : []);
    if (files.length === 0) return next();
    const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
    for (const file of files) {
        if (!file || !file.path) {
            throw new BadRequestException("File error");
        }
        const filePath = file.path;
        const buffer = fs.readFileSync(filePath);
        const type = await fileTypeFromBuffer(buffer);

    if (!type || !allowedTypes.includes(type.mime)){
        fs.unlinkSync(filePath)
        throw new BadRequestException("Invalid file type");
    }}
    return next();
}; 
