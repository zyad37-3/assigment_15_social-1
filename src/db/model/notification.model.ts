import mongoose, { HydratedDocument } from "mongoose";
import { INotification } from "../../common/interface";
import { NotificationTargetEnum } from "../../common/enum/notificationTargetEnum";


export const notificationSchema = new mongoose.Schema({
    //المستخدم اللي هيستقبل الإشعار
    recipient_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,

    },
    //المستخدم اللي تسبب في الإشعار
    sender_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    type: {
        type: String,
        required: true
    },
    target_id: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "target_model",
        required: true
    },
    target_model: {
        type: String,
        enum:NotificationTargetEnum,
        required: true
    },
    is_read: {
        type: Boolean,
        default: false

    },
}, {
    timestamps: true
})
export const NotificationModel = mongoose.models.Notification || mongoose.model<INotification>("Notification", notificationSchema)
export type HNotification = HydratedDocument<INotification>