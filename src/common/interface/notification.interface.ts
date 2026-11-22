import { Types } from "mongoose";
import { NotificationTargetEnum, NotificationTypeEnum } from "../enum/notificationTargetEnum";

export interface INotification {
    recipient_id: Types.ObjectId;
    sender_id: Types.ObjectId;
    type: NotificationTypeEnum;
    target_id: Types.ObjectId;
    target_model: NotificationTargetEnum;
    is_read: boolean;
    createdAt?: Date;
    updatedAt?: Date;


}
/*

notification_id	معرّف الإشعار
recipient_id	المستخدم اللي هيستقبل الإشعار
sender_id	المستخدم اللي تسبب في الإشعار
type	نوع الإشعار
target_id	معرّف العنصر المرتبط بالإشعار
is_read	هل المستخدم قرأ الإشعار؟
created_at	وقت إنشاء الإشعار
*/