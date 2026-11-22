import mongoose from "mongoose";
import { IUser } from "./user.interface";
import { PrivacyEnum, ReactionEnum } from "../enum";

export interface IReaction {
    createdAt?: Date;
    updatedAt?: Date;
    userId: mongoose.Types.ObjectId | IUser;
    reaction: ReactionEnum
}

export interface IPost {
    folderId:number
    userId: mongoose.Types.ObjectId | IUser;
    content: string;
    attachment: string[];
    mentions?: mongoose.Types.ObjectId[] | IUser[];
    reaction: IReaction[];
    privacy: PrivacyEnum;
    sharedBy: mongoose.Types.ObjectId[] | IUser[];
    allowShare:boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
// export interface IPost {
//     _id: Types.ObjectId;
//     userId: Types.ObjectId;
//     attachment: string[];
//     content?: string;
//     createdAt?: Date;
//     updatedAt?: Date;

// }
