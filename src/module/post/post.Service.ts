import { BadRequestException, NotFoundException } from "../../common/expiation";
import { IPost } from "../../common/interface/post.interface";
import { PostRepository, UserRepository } from "../../common/repository";
import { cashService, CashService, cloudService, CloudService, notificationService, NotificationService } from "../../common/services";
import { IFile } from "../../common/types";
import { createOtp } from "../../common/utils";
import { HUser } from "../../db/model";
import { CreateDto, updateDto } from "./dto/post.dto";
import { NotificationRepository } from "../../common/repository/notification.repository";
import { NotificationTargetEnum, NotificationTypeEnum } from "../../common/enum/notificationTargetEnum";


export class PostService {
    private cloudService: CloudService
    private cashService: CashService
    private postRepository: PostRepository
    private userRepository: UserRepository
    private notificationRepository: NotificationRepository
    private notificationService: NotificationService

    constructor() {
        this.cloudService = cloudService
        this.cashService = cashService
        this.notificationService = notificationService
        this.postRepository = new PostRepository()
        this.userRepository = new UserRepository()
        this.notificationRepository = new NotificationRepository()

    }
    async createPost({ content, allowShare, mentions, privacy }: CreateDto, files: IFile[], user: HUser): Promise<IPost> {
        const folderId = createOtp()
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions?.length) {
            throw new NotFoundException("some of mention account not exist")
        }
        const attachments = await Promise.all(
            files.map(file =>
                this.cloudService.uploadAsset({
                    file,
                    path: `Post/${folderId}`
                })
            )
        )
        const create = await this.postRepository.create({
            data: {
                folderId,
                content,
                attachment: attachments,
                userId: user._id,
                allowShare,
                mentions,
                privacy
            }
        })
        if (mentions?.length) {
            await Promise.all(
                mentions.map(async (mentionId) => {
                    await this.notificationRepository.create({
                        data: {
                            recipient_id: mentionId,
                            sender_id: user._id,
                            type: NotificationTypeEnum.MENTION,
                            target_id: create._id,
                            target_model: NotificationTargetEnum.POST,
                            is_read: false
                        }
                    })
                    await this.notificationService.sendNotifications({
                        tokens: await this.notificationService.getFCMs({
                            userId: mentionId
                        }),
                        notification: {
                            title: "New Mention",
                            body: "You were mentioned in a post"
                        }
                    })
                })
            )
        } return create
    }
    async getAllPost(user: HUser): Promise<IPost[]> {
        const postExist = await this.postRepository.find({
            filter: {
                userId: user._id
            }
        })


        if (postExist.length == 0) {
            throw new BadRequestException("not found posts")
        }
        return postExist
    }
    async getPostById(postId: string, user: HUser): Promise<IPost> {
        const postExist = await this.postRepository.findOne({
            filter: {
                _id: postId,
                userId: user._id
            }
        })

        if (!postExist) {
            throw new BadRequestException("not found posts")
        }
        return postExist
    }
    async deletePost(postId: string, user: HUser) {

        const postExist = await this.postRepository.deleteOne({
            filter: {
                _id: postId,
                userId: user._id
            }
        })

        if (!postExist.deletedCount) {
            throw new BadRequestException("invalid post")
        }
        return postExist
    }
    async updatePost(postId: string, { content }: updateDto, files: IFile[], user: HUser) {

        const postExist = await this.postRepository.findOne({
            filter: {
                _id: postId,
                userId: user._id
            }
        })

        if (!postExist) {
            throw new BadRequestException("invalid post")
        }
        const newAttachments = await Promise.all(
            (files ?? []).map(file =>
                this.cloudService.uploadAsset({
                    file,
                    path: `User/${user._id}`
                })
            )
        )
        const attachments = [
            ...(postExist.attachment ?? []),
            ...newAttachments
        ]

        const updatedPost = await this.postRepository.findOneAndUpdate({
            filter: {
                _id: postId,
                userId: user._id
            },
            update: {
                ...(content !== undefined && { content }),
                attachment: attachments
            },
            options: {
                new: true
            }
        })


        return updatedPost
    }
}
export const postService = new PostService()