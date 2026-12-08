"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentService = exports.CommentService = void 0;
const expiation_1 = require("../../common/expiation");
const repository_1 = require("../../common/repository");
const services_1 = require("../../common/services");
const utils_1 = require("../../common/utils");
const post_1 = require("../post");
class CommentService {
    cloudService;
    cashService;
    postRepository;
    postService;
    userRepository;
    commentRepository;
    constructor() {
        this.cloudService = services_1.cloudService;
        this.cashService = services_1.cashService;
        this.postRepository = new repository_1.PostRepository();
        this.postService = post_1.postService;
        this.userRepository = new repository_1.UserRepository();
        this.commentRepository = new repository_1.commentRepository();
    }
    async createComment({ postId, content, mentions }, files, user) {
        const post = await this.postService.getPost(postId, user);
        const folderId = (0, utils_1.createOtp)();
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions?.length) {
            throw new expiation_1.NotFoundException("some of mention account not exist");
        }
        const attachments = await Promise.all(files.map(file => this.cloudService.uploadAsset({
            file,
            path: `Post/${post.folderId}/comments/${folderId}`
        })));
        const create = await this.commentRepository.create({
            data: {
                postId,
                folderId,
                content,
                attachment: attachments,
                userId: user._id,
                mentions,
            }
        });
        return create.toJSON();
    }
    async replyComment({ commentId, postId, content, mentions }, files, user) {
        const parentComment = await this.commentRepository.findOne({
            filter: {
                _id: commentId
            },
            options: { populate: [{ path: 'postId', match: { ...this.postService.getPrivacy(user) } }] }
        });
        if (!parentComment?.postId) {
            throw new expiation_1.NotFoundException("fail to find matching comment");
        }
        const folderId = (0, utils_1.createOtp)();
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions?.length) {
            throw new expiation_1.NotFoundException("some of mention account not exist");
        }
        const attachments = await Promise.all(files.map(file => this.cloudService.uploadAsset({
            file,
            path: `Post/${postId.toString()}/comments/${parentComment.folderId}`
        })));
        const create = await this.commentRepository.create({
            data: {
                postId,
                folderId,
                content,
                attachment: attachments,
                userId: user._id,
                mentions,
                commentId
            }
        });
        return create.toJSON();
    }
    async getPostAndComment(postId) {
        const postExist = await this.postRepository.findOne({
            filter: {
                _id: postId
            }
        });
        if (!postExist) {
            throw new expiation_1.BadRequestException("not found posts");
        }
        const comments = await this.commentRepository.find({
            filter: {
                postId: postId
            },
            options: {
                populate: [
                    { path: "userId" },
                    { path: "postId" },
                ]
            }
        });
        return {
            post: postExist,
            comments
        };
    }
    async getCommentById(commentId) {
        const commentExist = await this.commentRepository.findOne({
            filter: {
                _id: commentId,
            }
        });
        if (!commentExist) {
            throw new expiation_1.BadRequestException("comment not found");
        }
        return commentExist;
    }
    async deleteReplies(commentId) {
        const replies = await this.commentRepository.find({
            filter: { commentId }
        });
        for (const reply of replies) {
            await this.deleteReplies(reply._id.toString());
        }
        await this.commentRepository.deleteMany({
            filter: { commentId }
        });
    }
    async deleteComment(commentId, user) {
        const commentExist = await this.commentRepository.findOne({
            filter: { _id: commentId }
        });
        if (!commentExist) {
            throw new expiation_1.BadRequestException("comment not found");
        }
        const isCommentOwner = commentExist.userId.toString() === user._id.toString();
        const postExist = await this.postRepository.findOne({
            filter: {
                _id: commentExist.postId,
                userId: user._id
            }
        });
        if (!isCommentOwner && !postExist) {
            throw new expiation_1.BadRequestException("not authorized to delete this comment");
        }
        await this.deleteReplies(commentId);
        const deleteComment = await this.commentRepository.deleteOne({
            filter: {
                _id: commentId,
            }
        });
        if (!deleteComment.deletedCount) {
            throw new expiation_1.BadRequestException("invalid post");
        }
        return deleteComment;
    }
    async updateComment(commentId, { content }, files, user) {
        const commentExist = await this.commentRepository.findOne({
            filter: {
                _id: commentId,
                userId: user._id
            }
        });
        if (!commentExist) {
            throw new expiation_1.BadRequestException("invalid comment");
        }
        const newAttachments = await Promise.all((files ?? []).map(file => this.cloudService.uploadAsset({
            file,
            path: `User/${user._id}`
        })));
        const attachments = [
            ...(commentExist.attachment ?? []),
            ...newAttachments
        ];
        const updatedPost = await this.commentRepository.findOneAndUpdate({
            filter: {
                _id: commentId,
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
exports.CommentService = CommentService;
exports.commentService = new CommentService();
