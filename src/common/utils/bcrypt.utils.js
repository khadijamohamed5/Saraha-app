import pkg from "bcryptjs";

export async function hash(password){
    return await pkg.hash(password, 12);
}

export async function compare(password, hashpassword){
    return await pkg.compare(password, hashpassword)
}
