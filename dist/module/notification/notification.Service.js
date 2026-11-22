"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
const expiation_1 = require("../../common/expiation");
const repository_1 = require("../../common/repository");
const notification_repository_1 = require("../../common/repository/notification.repository");
const services_1 = require("../../common/services");
const objectId_1 = require("./../../common/utils/objectId");
class NotificationService {
    cloudService;
    cashService;
    postRepository;
    userRepository;
    commentRepository;
    notificationRepository;
    constructor() {
        this.cloudService = services_1.cloudService;
        this.cashService = services_1.cashService;
        this.postRepository = new repository_1.PostRepository();
        this.userRepository = new repository_1.UserRepository();
        this.notificationRepository = new notification_repository_1.NotificationRepository();
        this.commentRepository = new repository_1.commentRepository();
    }
    async createNotification(data, user) {
        const account = await this.userRepository.findOne({
            filter: {
                _id: data.recipient_id,
            }
        });
        if (!account) {
            throw new expiation_1.BadRequestException("user is not exist");
        }
        if (user._id.equals(data.recipient_id)) {
            throw new expiation_1.BadRequestException("you cannot send notification to yourself");
        }
        const create = await this.notificationRepository.create({
            data: {
                sender_id: user._id,
                recipient_id: data.recipient_id,
                type: data.type,
                target_id: data.target_id,
                target_model: data.target_model
            }
        });
        return create;
    }
    async markAsRead(notificationId, user) {
        console.log((0, objectId_1.toObjectId)(notificationId));
        console.log(user._id);
        const not = await this.notificationRepository.findOne({
            filter: {
                _id: (0, objectId_1.toObjectId)(notificationId),
                recipient_id: user._id
            }
        });
        if (!not) {
            throw new expiation_1.BadRequestException("notificationId is not exist");
        }
        const update = await this.notificationRepository.findOneAndUpdate({
            filter: {
                _id: notificationId,
                recipient_id: user._id
            },
            update: {
                is_read: true
            }
        });
        return update;
    }
}
exports.NotificationService = NotificationService;
exports.notificationService = new NotificationService();
