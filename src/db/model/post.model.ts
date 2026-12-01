import mongoose, { HydratedDocument } from "mongoose";
import { IPost, IReaction } from "../../common/interface/post.interface";
import { PrivacyEnum, ReactionEnum } from "../../common/enum";
/*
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

*/

export const reactionSchema = new mongoose.Schema<IReaction>({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    reaction: {
        type: Number,
        enum: ReactionEnum,
        default: ReactionEnum.LIKE

    }
})
const postSchema = new mongoose.Schema<IPost>({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    mentions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    }],
    sharedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    }],
    allowShare: {type:Boolean,default:true},
    attachment: [String],
    content: {
        type: String,
        minlength: 2,
        trim: true,
        required: function () {
            return this.attachment?.length > 0 ? false : true
        }
    },
    privacy: {
        type: Number,
        enum: PrivacyEnum,
        default: PrivacyEnum.PUBLIC
    },
    folderId:{type:Number,required:true},
    reaction: [reactionSchema]

}, {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },

})
//الكود ده بيستخدم Virtual Populate في Mongoose، وده بيسمحلك تربط بين Post وComment من غير ما تخزّن الـ
//Comments داخل مستند الـ Post نفسه.
//populate :[{path:'comments'}]<=اعمله  post هااااام وهعمله لما اجيب ال 
postSchema.virtual("comments",{
    localField:"_id",
    foreignField:"postId",
    ref:"Comment",
    justOne:true
})
export const PostModel = mongoose.models.Post || mongoose.model<IPost>("Post", postSchema)
export type HPost = HydratedDocument<IPost>


// comments: {
//     type: [{
//         type: mongoose.Schema.Types.ObjectId,
//         ref: "Comment",

//     }]
// },
