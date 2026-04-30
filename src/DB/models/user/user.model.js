import { model, Schema } from "mongoose";
import { SYS_GENDER , SYS_ROLE} from "../../../common/index.js"


const schema = new Schema({
    userName : { type : String, required : true, minlength : 2, maxlength : 20, trim : true },
    email : { type : String, required : true, unique : true, trim : true, lowercase : true }, // trim : remove spaces 
    provider : { type : String, enum : ["google","system"], default : "system"}, 
    password : { type : String, 
        required : function(){ 
            if (this.provider == "google") return false;
            return true;
        }},
    gender : { type : Number, enum : Object.values(SYS_GENDER), default : SYS_GENDER.male},
    role : { type : Number, enum : Object.values(SYS_ROLE), default : SYS_ROLE.user},
    phoneNumber : { type : String, 
        required : function(){ 
            if(this.email) return false;
            return true  
        },
    },
    profilePic : { type : String },
    isEmailVerified : { type : Boolean , default : true },
    profilePic : { type : String },
    coverImages : { type : [String], default : [] },
    visitCount : { type : Number, default : 0 },
    twoStepVerification : { type : Boolean, default : false },
    credentialsUpdatedAt : { type : Date, default : Date.now()}
    
}, { 
    strict : false, 
    versionKey : false 
})

export const User = model("User", schema)