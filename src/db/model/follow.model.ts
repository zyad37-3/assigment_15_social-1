import mongoose from "mongoose";
import { IFollow } from "../../common/interface/follow.interface";



export const followSchema = new mongoose.Schema({
    //Follow الشخص اللي عمل .
    followerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        
    },
    //Follow الشخص اللي اتعمله .
    followingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {
    timestamps: true
})
followSchema.index({ followingId:1, followerId:1 },{unique: true})
followSchema.index({ followerId:1, followingId:1 })
export const followModel = mongoose.models.Follow || mongoose.model<IFollow>("Follow", followSchema)