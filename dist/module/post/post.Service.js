"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postService = exports.PostService = void 0;
const expiation_1 = require("../../common/expiation");
const repository_1 = require("../../common/repository");
const services_1 = require("../../common/services");
const utils_1 = require("../../common/utils");
const notification_repository_1 = require("../../common/repository/notification.repository");
const notificationTargetEnum_1 = require("../../common/enum/notificationTargetEnum");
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
    async getAllPost(user) {
        const postExist = await this.postRepository.find({
            filter: {
                userId: user._id
            }
        });
        if (postExist.length == 0) {
            throw new expiation_1.BadRequestException("not found posts");
        }
        return postExist;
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
    async updatePost(postId, { content }, files, user) {
        const postExist = await this.postRepository.findOne({
            filter: {
                _id: postId,
                userId: user._id
            }
        });
        if (!postExist) {
            throw new expiation_1.BadRequestException("invalid post");
        }
        const newAttachments = await Promise.all((files ?? []).map(file => this.cloudService.uploadAsset({
            file,
            path: `User/${user._id}`
        })));
        const attachments = [
            ...(postExist.attachment ?? []),
            ...newAttachments
        ];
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
        });
        return updatedPost;
    }
}
exports.PostService = PostService;
exports.postService = new PostService();
