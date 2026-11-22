import { followModel, PostModel } from "../../db/model";
import { NotificationModel } from "../../db/model/notification.model";
import { IFollow, INotification } from "../interface";
import { DataBaseRepository } from "./base.repository";



export class NotificationRepository extends DataBaseRepository<INotification> {
    constructor() {
        super(NotificationModel)
    }}
