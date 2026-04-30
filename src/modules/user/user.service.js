import { userRepository } from "../../DB/models/user/user.repository.js"
import { BadRequestException, NotFoundException, SYS_MESSAGE, SYS_ROLE } from '../../common/index.js';
import fs from "node:fs"

export const checkUserExist = async (filter) => {
    return await userRepository.getOne(filter)  
}

export const createUser = async(userData)=> {
    return await userRepository.create(userData) 
}


export const getProfile = async (filter, currentUser)=>{
    const user = await  userRepository.getOne(filter); 
    if (!user) throw new NotFoundException(SYS_MESSAGE.user.notFound);

    await userRepository.update(
        { _id: user._id },
        { $inc: { visitCount: 1 } }
    );

    // hide visitCount if not admin
    if (currentUser.role !== SYS_ROLE.admin) {
        user.visitCount = undefined;
    }
    return user;
};


export const uploadProfilePic = async (user, file)=>{
    const updatedUser = await userRepository.update({ _id : user._id }, { profilePic : file.path})
    if (!updatedUser) throw new NotFoundException(SYS_MESSAGE.user.notFound)

    // delete old pic 
    if(fs.existsSync(user.profilePic)) fs.unlinkSync(user.profilePic)
    return updatedUser;
}

export const uploadCoverImages = async (user, files) => {
    const existingUser = await userRepository.getOne({ _id: user._id });
    if (!existingUser) throw new NotFoundException(SYS_MESSAGE.user.notFound);

    const existingCount = existingUser.coverImages?.length || 0;
    const newCount = files?.length || 0;

    if (existingCount + newCount !== 2) {
        throw new BadRequestException("Cover images must be exactly 2");
    }

    const paths = files.map(file => file.path);

    // update into DB
    const updatedUser = await userRepository.update(
        { _id: user._id },
        { coverImages: [...existingUser.coverImages, ...paths] },
        { new: true }
    );
    return updatedUser;
};


export const removeProfilePic = async (user) => {
    const existingUser = await userRepository.getOne({ _id: user._id });
    if (!existingUser) throw new NotFoundException(SYS_MESSAGE.user.notFound);

    // check if user has profile pic
    if (!existingUser.profilePic) {
        throw new BadRequestException("User does not have a profile picture");
    }

    // delete from hard disk
    if (fs.existsSync(existingUser.profilePic)) {
        fs.unlinkSync(existingUser.profilePic);
    }

    // remove from DB
    const updatedUser = await userRepository.update(
        { _id: user._id },
        { $unset: { profilePic: 1 } },
        { new: true }
    );

    return updatedUser;
};
