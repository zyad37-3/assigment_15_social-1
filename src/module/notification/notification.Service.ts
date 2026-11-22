import { BadRequestException } from "../../common/expiation";
import { commentRepository, PostRepository, UserRepository } from "../../common/repository";
import { NotificationRepository } from "../../common/repository/notification.repository";
import { cashService, CashService, cloudService, CloudService } from "../../common/services";
import { HUser } from "../../db/model";
import { NotificationDto } from "./dto/post.dto";
import { toObjectId } from './../../common/utils/objectId';


export class NotificationService {
    private cloudService: CloudService
    private cashService: CashService
    private postRepository: PostRepository
    private userRepository: UserRepository
    private commentRepository: commentRepository
    private notificationRepository: NotificationRepository

    constructor() {
        this.cloudService = cloudService
        this.cashService = cashService
        this.postRepository = new PostRepository()
        this.userRepository = new UserRepository()
        this.notificationRepository = new NotificationRepository()
        this.commentRepository = new commentRepository()
    }
    async createNotification(data: NotificationDto, user: HUser) {
        const account = await this.userRepository.findOne({
            filter: {
                _id: data.recipient_id,

            }
        })

        if (!account) {
            throw new BadRequestException("user is not exist")
        }
        if (user._id.equals(data.recipient_id)) {
            throw new BadRequestException("you cannot send notification to yourself")
        }
        const create = await this.notificationRepository.create({
            data: {
                sender_id: user._id,
                recipient_id: data.recipient_id,
                type: data.type,
                target_id: data.target_id,
                target_model: data.target_model
            }
        })

        return create
    }
    
    async markAsRead(notificationId: string, user: HUser) {
        console.log(toObjectId(notificationId));
        console.log(user._id);


        const not = await this.notificationRepository.findOne({
            filter: {
                _id: toObjectId(notificationId),
                recipient_id: user._id

            }
        })
        if (!not) {
            throw new BadRequestException("notificationId is not exist")
        }

        const update = await this.notificationRepository.findOneAndUpdate({
            filter: {
                _id: notificationId,
                recipient_id: user._id
            },
            update: {
                is_read: true
            }
        })
        return update
    }
}
export const notificationService = new NotificationService()