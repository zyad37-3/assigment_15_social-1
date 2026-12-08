import { BadRequestException, NotFoundException } from "../../common/expiation";
import { commentRepository, PostRepository, UserRepository } from "../../common/repository";
import { cashService, CashService, cloudService, CloudService } from "../../common/services";
import { IFile } from "../../common/types";
import { createOtp } from "../../common/utils";
import { HPost, HUser } from "../../db/model";
import { postService, PostService } from "../post";
import { CreateDto, replyCommentDto, updateDto } from "./dto/post.dto";


export class CommentService {
    private cloudService: CloudService
    private cashService: CashService
    private postRepository: PostRepository
    private postService: PostService
    private userRepository: UserRepository
    private commentRepository: commentRepository

    constructor() {
        this.cloudService = cloudService
        this.cashService = cashService
        this.postRepository = new PostRepository()
        this.postService = postService
        this.userRepository = new UserRepository()
        this.commentRepository = new commentRepository()
    }
    async createComment({ postId, content, mentions }: CreateDto, files: IFile[], user: HUser) {


        const post = await this.postService.getPost(postId, user)
        const folderId = createOtp()
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions?.length) {
            throw new NotFoundException("some of mention account not exist")
        }
        const attachments = await Promise.all(
            files.map(file =>
                this.cloudService.uploadAsset({
                    file,
                    path: `Post/${post.folderId}/comments/${folderId}`
                })
            )
        )
        const create = await this.commentRepository.create({
            data: {
                postId,
                folderId,
                content,
                attachment: attachments,
                userId: user._id,
                mentions,

            }
        })
        return create.toJSON()
    }
    async replyComment({ commentId, postId, content, mentions }: replyCommentDto, files: IFile[], user: HUser) {
        const parentComment = await this.commentRepository.findOne({
            filter: {
                _id: commentId
            },
            options: { populate: [{ path: 'postId', match: { ...this.postService.getPrivacy(user) } }] }
        })
        if (!parentComment?.postId) {
            throw new NotFoundException("fail to find matching comment")
        }
        // const post = await this.postService.getPost(postId, user)
        const folderId = createOtp()
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions?.length) {
            throw new NotFoundException("some of mention account not exist")
        }
        const attachments = await Promise.all(
            files.map(file =>
                this.cloudService.uploadAsset({
                    file,
                    path: `Post/${postId.toString()}/comments/${parentComment.folderId}`
                })
            )
        )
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
        })
        return create.toJSON()
    }
    async getPostAndComment(postId: string) {

        const postExist = await this.postRepository.findOne({
            filter: {
                _id: postId
            }
        })


        if (!postExist) {
            throw new BadRequestException("not found posts")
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
        })

        return {
            post: postExist,
            comments
        }
    }
    async getCommentById(commentId: string) {
        const commentExist = await this.commentRepository.findOne({
            filter: {
                _id: commentId,

            }
        })
        if (!commentExist) {
            throw new BadRequestException("comment not found")
        }
        return commentExist
    }
    async deleteReplies(commentId: string) {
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
    async deleteComment(commentId: string, user: HUser) {


        const commentExist = await this.commentRepository.findOne({
            filter: { _id: commentId }
        })

        if (!commentExist) {
            throw new BadRequestException("comment not found")
        }

        const isCommentOwner =
            commentExist.userId.toString() === user._id.toString()

        const postExist = await this.postRepository.findOne({
            filter: {
                _id: commentExist.postId,
                userId: user._id
            }
        })

        if (!isCommentOwner && !postExist) {
            throw new BadRequestException("not authorized to delete this comment")
        }
        await this.deleteReplies(commentId);
        const deleteComment = await this.commentRepository.deleteOne({
            filter: {
                _id: commentId,
            }
        })

        if (!deleteComment.deletedCount) {
            throw new BadRequestException("invalid post")
        }
        return deleteComment
    }
    async updateComment(commentId: string, { content }: updateDto, files: IFile[], user: HUser) {

        const commentExist = await this.commentRepository.findOne({
            filter: {
                _id: commentId,
                userId: user._id
            }
        })

        if (!commentExist) {
            throw new BadRequestException("invalid comment")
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
            ...(commentExist.attachment ?? []),
            ...newAttachments
        ]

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
        })

        return updatedPost
    }
}
export const commentService = new CommentService()