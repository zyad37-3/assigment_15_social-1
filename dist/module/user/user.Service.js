"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = exports.UserService = void 0;
const enum_1 = require("../../common/enum");
const expiation_1 = require("../../common/expiation");
const repository_1 = require("../../common/repository");
const friend_repository_1 = require("../../common/repository/friend.repository");
const security_1 = require("../../common/security");
const services_1 = require("../../common/services");
const config_1 = require("../../config");
class UserService {
    userRepository;
    friendRepository;
    cashService;
    tokenService;
    cloudService;
    followRepository;
    notificationService;
    constructor() {
        this.notificationService = services_1.notificationService;
        this.cloudService = services_1.cloudService;
        this.cashService = services_1.cashService;
        this.tokenService = services_1.tokenService;
        this.userRepository = new repository_1.UserRepository();
        this.followRepository = new repository_1.FollowRepository();
        this.friendRepository = new friend_repository_1.FriendRepository();
    }
    async profileUpdate(data, user) {
        if (data.phone) {
            if (data.phone == await (0, security_1.decrypt)(user.phone)) {
                delete data.phone;
            }
            else {
                data.phone = await (0, security_1.encrypt)(data.phone);
            }
        }
        const update = await this.userRepository.findOneAndUpdate({
            filter: {
                id: user._id
            },
            update: {
                ...data
            }
        });
        console.log({ update });
        return update;
    }
    async profileImage({ Originalname, ContentType }, user) {
        const oldImage = user.image;
        const { Key, url } = await this.cloudService.createPreSignedUploadAssetLink({
            Originalname,
            ContentType,
            path: `User/${user._id.toString()}/profile`
        });
        return url;
    }
    async profileCoverImage(files, user) {
        const oldCover = user.coverImage || [];
        user.coverImage = await this.cloudService.uploadAssets({
            files,
            path: `User/${user._id.toString()}/profile/cover`
        });
        user.save();
        if (oldCover?.length) {
            await this.cloudService.deleteAssets({ Keys: oldCover });
        }
        return user.toJSON();
    }
    async rotateToken(user, payload, issuer, FCM) {
        const accessExpires = (payload.iat + config_1.ACCESS_TOKEN_EXPIRES_IN) * 1000;
        const currentTime = Date.now() + (3 * 60000);
        if (currentTime < accessExpires) {
            throw new expiation_1.ConflictException("sorry we can not create now login credentials while current access token stilled within  valid");
        }
        if (!FCM)
            throw new expiation_1.BadRequestException("FCM is not found");
        const data = await this.tokenService.createLoginCredentials({ user, issuer });
        await this.tokenService.createRevokeToken({ payload });
        await this.notificationService.removeFCM({
            userId: user._id,
            FCM
        });
        return data;
    }
    async follow(user, followingId) {
        const existUser = await this.userRepository.findOne({
            filter: {
                _id: followingId
            }
        });
        if (!existUser) {
            throw new expiation_1.BadRequestException("user is not exist");
        }
        if (user._id.toString() === followingId.toString()) {
            throw new expiation_1.BadRequestException("no follow is your self");
        }
        const reFollow = await this.followRepository.findOne({
            filter: {
                followerId: user._id,
                followingId
            }
        });
        if (reFollow) {
            throw new expiation_1.BadRequestException("Already following this user");
        }
        const follow = await this.followRepository.create({
            data: {
                followerId: user._id,
                followingId
            }
        });
        return follow;
    }
    async unfollow(user, followingId) {
        console.log(followingId);
        const existUser = await this.userRepository.findOne({
            filter: {
                _id: followingId
            }
        });
        if (!existUser) {
            throw new expiation_1.BadRequestException("user is not exist");
        }
        if (user._id.toString() === followingId.toString()) {
            throw new expiation_1.BadRequestException("no follow is your self");
        }
        const unfollowResult = await this.followRepository.deleteOne({
            filter: {
                followerId: user._id,
                followingId
            }
        });
        if (!unfollowResult.deletedCount) {
            throw new expiation_1.BadRequestException("you are not following this user");
        }
        return unfollowResult;
    }
    async sendFriendRequest({ receiverId, note }, user) {
        if (receiverId.toString() == user._id.toString()) {
            throw new expiation_1.ConflictException("you cannot send friend request to your self");
        }
        const receiver = await this.userRepository.findOne({
            filter: { _id: receiverId }
        });
        if (!receiver) {
            throw new expiation_1.NotFoundException("invalid receiver account");
        }
        const checkRequestDuplicated = await this.friendRepository.findOne({
            filter: {
                senderId: { $in: [user._id, receiverId] },
                receiverId: { $in: [user._id, receiverId] },
            }
        });
        if (checkRequestDuplicated) {
            throw new expiation_1.ConflictException("React already exist");
        }
        const request = await this.friendRepository.create({
            data: {
                senderId: user._id,
                receiverId: receiver._id,
                note
            }
        });
        return request.toJSON();
    }
    async acceptFriendRequest({ friendRequestId }, user) {
        const request = await this.friendRepository.findOneAndUpdate({
            filter: {
                _id: friendRequestId,
                status: enum_1.FriendRequestEnum.PENDING,
                receiverId: user._id
            },
            update: {
                status: enum_1.FriendRequestEnum.ACCEPTED
            }
        });
        if (!request) {
            throw new expiation_1.NotFoundException("invalid request");
        }
        await Promise.all([
            this.userRepository.updateOne({
                filter: { _id: request.senderId },
                update: {
                    $addToSet: { friends: request.receiverId }
                }
            }),
            this.userRepository.updateOne({
                filter: { _id: request.receiverId },
                update: {
                    $addToSet: { friends: request.senderId }
                }
            })
        ]);
        return request.toJSON();
    }
    async cancelFriendRequest({ friendRequestId }, user) {
        const request = await this.friendRepository.findOneAndDelete({
            filter: {
                _id: friendRequestId,
                status: enum_1.FriendRequestEnum.PENDING,
                $or: [{ receiverId: user._id }, { senderId: user._id }]
            }
        });
        if (!request) {
            throw new expiation_1.NotFoundException("invalid request");
        }
        return request.toJSON();
    }
    async unFriendRequest(friendId, user) {
        const userExist = await this.userRepository.findOne({
            filter: {
                _id: friendId
            }
        });
        if (!userExist) {
            throw new expiation_1.NotFoundException("invalid receiver account");
        }
        const twoUser = await this.friendRepository.findOne({
            filter: {
                status: enum_1.FriendRequestEnum.ACCEPTED,
                $or: [{ receiverId: user._id, senderId: friendId }, { senderId: user._id, receiverId: friendId }]
            }
        });
        if (!twoUser) {
            throw new expiation_1.NotFoundException("you not friend");
        }
        const [deletedRequest] = await Promise.all([
            this.friendRepository.findOneAndDelete({
                filter: {
                    _id: twoUser._id,
                    status: enum_1.FriendRequestEnum.ACCEPTED
                }
            }),
            this.userRepository.updateOne({
                filter: { _id: user._id },
                update: {
                    $pull: { friends: friendId }
                }
            }),
            this.userRepository.updateOne({
                filter: { _id: friendId },
                update: {
                    $pull: { friends: user._id }
                }
            })
        ]);
        return deletedRequest;
    }
    async logout(user, payload, { action = enum_1.LogoutEnum.DEVISE, FCM }) {
        if (FCM) {
            const allFCM = await this.notificationService.getFCMs({ userId: user._id });
            if (!allFCM.includes(FCM))
                throw new expiation_1.NotFoundException("FCM not exist");
        }
        switch (action) {
            case enum_1.LogoutEnum.ALL:
                user.changeCredentialsTime = new Date();
                await user.save();
                await this.cashService.del({ key: await this.cashService.keys({ key: await this.tokenService.userBaseRevokeTokenKey({ userId: payload.sub }) }) });
                await this.notificationService.removeFCMUser({
                    userId: user._id,
                });
                break;
            default:
                if (!FCM)
                    throw new expiation_1.BadRequestException("FCM is not found");
                await this.tokenService.createRevokeToken({ payload });
                await this.notificationService.removeFCM({
                    userId: user._id,
                    FCM
                });
                break;
        }
        return;
    }
}
exports.UserService = UserService;
exports.userService = new UserService();
