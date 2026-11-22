import mongoose, { HydratedDocument } from "mongoose";
import { IFriend } from "../../common/interface";
import { FriendRequestEnum } from "../../common/enum";


export const friendSchema = new mongoose.Schema({

    receiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },
    note: {
        type: String,

    },
    status: {
        type: String,
        enum: FriendRequestEnum,
        default: FriendRequestEnum.PENDING,
        required: true
    }
}, {
    timestamps: true
})
export const FriendModel = mongoose.models.Friend || mongoose.model<IFriend>("Friend", friendSchema)
export type HFriend = HydratedDocument<IFriend>
