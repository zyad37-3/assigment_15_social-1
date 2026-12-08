import { BadRequestException, NotFoundException } from "../../common/expiation";
import { IPost } from "../../common/interface/post.interface";
import { PostRepository, UserRepository } from "../../common/repository";
import { cashService, CashService, cloudService, CloudService, notificationService, NotificationService } from "../../common/services";
import { IFile } from "../../common/types";
import { createOtp, toObjectId } from "../../common/utils";
import { HPost, HUser } from "../../db/model";
import { CreatePostDto, ListDto, ReactDto, updatePostDto } from "./dto/post.dto";
import { NotificationRepository } from "../../common/repository/notification.repository";
import { NotificationTargetEnum, NotificationTypeEnum } from "../../common/enum/notificationTargetEnum";
import { IPaginate } from './../../common/interface/paginate.interface';
import { PrivacyEnum } from "../../common/enum";
import { populate } from "dotenv";

const postPopulate = [{
    path: "comments",
    match: { commentId: { $exists: false } },
    populate: [{
        path: "replies"
        , populate: [{ path: "replies" }]
    }]
}]
const populatePost = [
    { path: "userId", populate: [{ path: "friends" }] },
    { path: "mentions" },
    { path: "sharedBy" },
    { path: "reaction.userId" },

]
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
    getPrivacy(user: HUser) {
        return {
            $or: [
                { privacy: PrivacyEnum.PUBLIC },
                { privacy: PrivacyEnum.ONLY_MY, userId: user._id },
                { privacy: PrivacyEnum.PUBLIC, $in: { userId: user.id, ...user.friends } },
            ]

        }
    }
    async getPost(postId: string, user: HUser): Promise<HPost> {
        const account = await this.postRepository.findOne({
            filter: {
                _id: postId,
                ...this.getPrivacy(user)
            },
            options: {
                populate: populatePost
            }
        })

        if (!account) {
            throw new NotFoundException("invalid post")
        }
        return account
    }
    async createPost({ content, allowShare, mentions, privacy }: CreatePostDto, files: IFile[], user: HUser): Promise<IPost> {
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
    async getAllPost(user: HUser, { limit, page, search }: ListDto["query"]): Promise<IPaginate<IPost>> {


        return await this.postRepository.pagination({
            filter: {
                ...this.getPrivacy(user)
            },
            options: {
                populate: postPopulate
            },
            limit,
            page,
        })


        // if (postExist.length == 0) {
        //     throw new BadRequestException("not found posts")
        // }
        // return postExist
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
    async updatePost({ postId }: updatePostDto['params'], {
        content,
        removeAttachment = [],
        removeMentions = [],
        allowShare,
        mentions = [],
        privacy

    }: updatePostDto['body'], files: IFile[], user: HUser): Promise<IPost> {
        console.log(postId);

        const folderId = createOtp()
        if (mentions?.length && ((await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions.length)) {
            throw new NotFoundException("some mentions account not exist")
        }

        const post = await this.postRepository.findOne({
            filter: {
                _id: postId,
                userId: user._id
            }
        })

        if (!post) {
            throw new BadRequestException("invalid post")
        }

        removeAttachment = removeAttachment?.filter((ele) => post.attachment.includes(ele))

        const postAttachmentLength = post.attachment.length + files.length - removeAttachment.length
        if (postAttachmentLength > 3) {
            throw new BadRequestException("post cannot hold more than 3 files")
        }
        const postContent = content ?? post?.content

        if (!postContent?.length && postAttachmentLength < 1) {
            throw new BadRequestException("post cannot be empty")

        }


        let newAttachment: string[] = []
        if (files.length) {
            newAttachment = await this.cloudService.uploadAssets({ files, path: `Post/${folderId}` })
        }


        const updatedPost = await this.postRepository.findOneAndUpdate({
            filter: {
                _id: postId,
                userId: user._id,
                $expr: {
                    $lte: [{
                        $size: {
                            $setUnion: [
                                {
                                    $setDifference: [
                                        "$attachment",
                                        removeAttachment
                                    ]
                                },
                                newAttachment
                            ]
                        }

                    }, 3

                    ]
                }
            },
            update: [
                {
                    $set: {
                        content: postContent,
                        allowShare: allowShare ?? post.allowShare,
                        privacy: privacy ?? post.privacy,
                        mentions: {
                            $setUnion: [
                                {
                                    $setDifference: [
                                        "$mentions",
                                        removeMentions.map((ele) => toObjectId(ele))
                                    ]
                                },
                                mentions.map((ele) => toObjectId(ele))
                            ]
                        },
                        attachment: {
                            $setUnion: [
                                {
                                    $setDifference: [
                                        "$attachment",
                                        removeAttachment
                                    ]
                                },
                                newAttachment
                            ]
                        },
                    }
                }

            ]
        })
        if (!updatedPost) {
            if (newAttachment?.length) {
                await this.cloudService.deleteAssets({ Keys: newAttachment })
            }
            throw new NotFoundException("invalid post")
        }
        if (removeAttachment?.length) {
            await this.cloudService.deleteAssets({ Keys: removeAttachment })
        }

        return updatedPost
    }
    async react({ postId }: ReactDto['params'], { reaction }: ReactDto['body'], user: HUser) {
        const post = await this.postRepository.findOneAndUpdate({
            filter: {
                _id: postId,
                ...this.getPrivacy(user),

            },
            update: [
                {
                    $set: {
                        reaction: {
                            $let: {
                                vars: {
                                    userReaction: {
                                        $filter: {
                                            input: '$reaction',
                                            as: "item",
                                            cond: { $eq: ['$$item.userId', user._id] }
                                        }
                                    }
                                },
                                in: {
                                    $cond: [
                                        { $gt: [{ $size: '$$userReaction' }, 0] },
                                        //if true check
                                        {
                                            $cond: [
                                                { $eq: [{ $first: '$$userReaction.reaction' }, reaction] },
                                                //if the same reaction delete
                                                {
                                                    $filter: {
                                                        input: '$reaction',
                                                        as: 'item',
                                                        cond: { $ne: ['$$item.userId', user._id] }
                                                    }
                                                },
                                                //else change
                                                {
                                                    $map: {
                                                        input: '$reaction',
                                                        as: "item",
                                                        in: {
                                                            $cond: [
                                                                { $eq: ['$$item.userId', user._id] },
                                                                //
                                                                {
                                                                    $mergeObjects: [
                                                                        '$$item',
                                                                        {
                                                                            reaction,
                                                                            updatedAt: '$$NOW'
                                                                        }
                                                                    ]
                                                                },
                                                                //
                                                                '$$item'
                                                            ]

                                                        }
                                                    }
                                                }
                                            ]
                                        },
                                        //if not then add reaction
                                        {
                                            $concatArrays: [
                                                '$reaction',
                                                [{
                                                    userId: user._id,
                                                    reaction,
                                                    createdAt: "$$NOW",
                                                    updatedAt: "$$NOW"
                                                }]
                                            ]
                                        }
                                    ]
                                }
                            }
                        }
                    }
                }
            ],
            options: {
                populate: populatePost
            }
        })

        return post
    }
}
export const postService = new PostService()