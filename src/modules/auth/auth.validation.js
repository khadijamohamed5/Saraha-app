import joi from "joi"
import { generalFields } from "../../middlewares/validation.middleware.js";

// made this schema to validate the signup
export const signupSchema = joi
.object({
    userName : generalFields.userName,
    email : generalFields.email,
    phoneNumber : generalFields.phoneNumber,
    gender : generalFields.gender,
    role : generalFields.role,
    password : generalFields.password,
    rePassword : generalFields.rePassword
})
.or("email","phoneNumber") 
.required(); 


export const loginSchema = joi
.object({
    email : generalFields.email,
    password : generalFields.password
}).required()
