"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postService = exports.PostService = void 0;
const expiation_1 = require("../../common/expiation");
const repository_1 = require("../../common/repository");
const services_1 = require("../../common/services");
const utils_1 = require("../../common/utils");
const notification_repository_1 = require("../../common/repository/notification.repository");
const notificationTargetEnum_1 = require("../../common/enum/notificationTargetEnum");
const enum_1 = require("../../common/enum");
const postPopulate = [{
        path: "comments",
        match: { commentId: { $exists: false } },
        populate: [{
                path: "replies",
                populate: [{ path: "replies" }]
            }]
    }];
const populatePost = [
    { path: "userId", populate: [{ path: "friends" }] },
    { path: "mentions" },
    { path: "sharedBy" },
    { path: "reaction.userId" },
];
class PostService {
    cloudService;
    cashService;
    postRepository;
    userRepository;
    notificationRepository;
    notificationService;
    constructor() {
        this.cloudService = services_1.cloudService;
        this.cashService = services_1.cashService;
        this.notificationService = services_1.notificationService;
        this.postRepository = new repository_1.PostRepository();
        this.userRepository = new repository_1.UserRepository();
        this.notificationRepository = new notification_repository_1.NotificationRepository();
    }
    getPrivacy(user) {
        return {
            $or: [
                { privacy: enum_1.PrivacyEnum.PUBLIC },
                { privacy: enum_1.PrivacyEnum.ONLY_MY, userId: user._id },
                { privacy: enum_1.PrivacyEnum.PUBLIC, $in: { userId: user.id, ...user.friends } },
            ]
        };
    }
    async getPost(postId, user) {
        const account = await this.postRepository.findOne({
            filter: {
                _id: postId,
                ...this.getPrivacy(user)
            },
            options: {
                populate: populatePost
            }
        });
        if (!account) {
            throw new expiation_1.NotFoundException("invalid post");
        }
        return account;
    }
    async createPost({ content, allowShare, mentions, privacy }, files, user) {
        const folderId = (0, utils_1.createOtp)();
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions?.length) {
            throw new expiation_1.NotFoundException("some of mention account not exist");
        }
        const attachments = await Promise.all(files.map(file => this.cloudService.uploadAsset({
            file,
            path: `Post/${folderId}`
        })));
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
        });
        if (mentions?.length) {
            await Promise.all(mentions.map(async (mentionId) => {
                await this.notificationRepository.create({
                    data: {
                        recipient_id: mentionId,
                        sender_id: user._id,
                        type: notificationTargetEnum_1.NotificationTypeEnum.MENTION,
                        target_id: create._id,
                        target_model: notificationTargetEnum_1.NotificationTargetEnum.POST,
                        is_read: false
                    }
                });
                await this.notificationService.sendNotifications({
                    tokens: await this.notificationService.getFCMs({
                        userId: mentionId
                    }),
                    notification: {
                        title: "New Mention",
                        body: "You were mentioned in a post"
                    }
                });
            }));
        }
        return create;
    }
    async getAllPost(user, { limit, page, search }) {
        return await this.postRepository.pagination({
            filter: {
                ...this.getPrivacy(user)
            },
            options: {
                populate: postPopulate
            },
            limit,
            page,
        });
    }
    async getPostById(postId, user) {
        const postExist = await this.postRepository.findOne({
            filter: {
                _id: postId,
                userId: user._id
            }
        });
        if (!postExist) {
            throw new expiation_1.BadRequestException("not found posts");
        }
        return postExist;
    }
    async deletePost(postId, user) {
        const postExist = await this.postRepository.deleteOne({
            filter: {
                _id: postId,
                userId: user._id
            }
        });
        if (!postExist.deletedCount) {
            throw new expiation_1.BadRequestException("invalid post");
        }
        return postExist;
    }
    async updatePost({ postId }, { content, removeAttachment = [], removeMentions = [], allowShare, mentions = [], privacy }, files, user) {
        console.log(postId);
        const folderId = (0, utils_1.createOtp)();
        if (mentions?.length && ((await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions.length)) {
            throw new expiation_1.NotFoundException("some mentions account not exist");
        }
        const post = await this.postRepository.findOne({
            filter: {
                _id: postId,
                userId: user._id
            }
        });
        if (!post) {
            throw new expiation_1.BadRequestException("invalid post");
        }
        removeAttachment = removeAttachment?.filter((ele) => post.attachment.includes(ele));
        const postAttachmentLength = post.attachment.length + files.length - removeAttachment.length;
        if (postAttachmentLength > 3) {
            throw new expiation_1.BadRequestException("post cannot hold more than 3 files");
        }
        const postContent = content ?? post?.content;
        if (!postContent?.length && postAttachmentLength < 1) {
            throw new expiation_1.BadRequestException("post cannot be empty");
        }
        let newAttachment = [];
        if (files.length) {
            newAttachment = await this.cloudService.uploadAssets({ files, path: `Post/${folderId}` });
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
                                        removeMentions.map((ele) => (0, utils_1.toObjectId)(ele))
                                    ]
                                },
                                mentions.map((ele) => (0, utils_1.toObjectId)(ele))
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
        });
        if (!updatedPost) {
            if (newAttachment?.length) {
                await this.cloudService.deleteAssets({ Keys: newAttachment });
            }
            throw new expiation_1.NotFoundException("invalid post");
        }
        if (removeAttachment?.length) {
            await this.cloudService.deleteAssets({ Keys: removeAttachment });
        }
        return updatedPost;
    }
    async react({ postId }, { reaction }, user) {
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
                                        {
                                            $cond: [
                                                { $eq: [{ $first: '$$userReaction.reaction' }, reaction] },
                                                {
                                                    $filter: {
                                                        input: '$reaction',
                                                        as: 'item',
                                                        cond: { $ne: ['$$item.userId', user._id] }
                                                    }
                                                },
                                                {
                                                    $map: {
                                                        input: '$reaction',
                                                        as: "item",
                                                        in: {
                                                            $cond: [
                                                                { $eq: ['$$item.userId', user._id] },
                                                                {
                                                                    $mergeObjects: [
                                                                        '$$item',
                                                                        {
                                                                            reaction,
                                                                            updatedAt: '$$NOW'
                                                                        }
                                                                    ]
                                                                },
                                                                '$$item'
                                                            ]
                                                        }
                                                    }
                                                }
                                            ]
                                        },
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
        });
        return post;
    }
}
exports.PostService = PostService;
exports.postService = new PostService();
