import { Types } from "mongoose";
import { IPost, IReaction } from "./post.interface";
import mongoose from "mongoose";
import { IUser } from "./user.interface";

export interface IComment {

    folderId: number
    postId: mongoose.Types.ObjectId | IUser;
    userId: mongoose.Types.ObjectId | IPost;
    commentId?: mongoose.Types.ObjectId | IComment;
    attachment: string[];
    content?: string;
    reaction?: IReaction[];
    mentions?: mongoose.Types.ObjectId[] | IUser[];
    createdAt?: Date;
    updatedAt?: Date;

}
