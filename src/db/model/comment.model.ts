import mongoose from "mongoose";
import { IComment } from "../../common/interface";
import { HydratedDocument } from "mongoose";
import { reactionSchema } from "./post.model";



export const commentSchema = new mongoose.Schema<IComment>({
    folderId: { type: Number },
    attachment: {
        type: [String],
    },
    content: {
        type: String,
        minlength: 2,
        trim: true,
        required: function (): boolean {
            return this.attachment?.length > 0 ? false : true
        }
    },
    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    commentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment",
    },
    mentions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    }],
    reaction: [reactionSchema],


},
    {
        timestamps: true,
        strict: true,
        strictQuery: true,
        toObject: { virtuals: true },
        toJSON: { virtuals: true },

    })
commentSchema.virtual("replies", {
    localField: "_id",
    foreignField: "commentId",
    ref: "Comment",
    justOne: true
})

export const commentModel = mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema)
export type HComment = HydratedDocument<IComment>
