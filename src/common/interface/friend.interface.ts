import mongoose, { Types } from "mongoose";
import { IUser } from "./user.interface";

export interface IFriend {
    senderId:mongoose.Types.ObjectId|IUser;
    receiverId: mongoose.Types.ObjectId|IUser;
    note?: string;
    createdAt?: Date;
    updatedAt?: Date;

}
