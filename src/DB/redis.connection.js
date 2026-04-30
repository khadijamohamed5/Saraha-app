import { createClient } from "redis";

export const redisClient = createClient({
    url : process.env.REDIS_URL,
});

export async function redisConnect(){
    redisClient.connect()
    .then(()=>{
        console.log("redis connected successfully")
    })
    .catch((err)=>{
        console.log("redis fail to connect")
    })
}