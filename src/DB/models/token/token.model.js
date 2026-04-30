import { model, Schema, SchemaType } from "mongoose";

const schema = new Schema({
    token : String,
    userId : { type : Schema.Types.ObjectId, ref:"User", required : true },
    expiresAt : {
        type : Date,
        index : { expires : 0 } // TTL >> Time To Live  
    }
})

export const Token = model("Token", schema)