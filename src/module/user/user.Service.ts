import { FriendRequestEnum, LogoutEnum } from "../../common/enum";
import { BadRequestException, ConflictException, NotFoundException } from "../../common/expiation";
import { IFriend, IUser } from "../../common/interface";
import { FollowRepository, UserRepository } from "../../common/repository";
import { FriendRepository } from "../../common/repository/friend.repository";
import { NotificationRepository } from "../../common/repository/notification.repository";
import { decrypt, encrypt } from "../../common/security";
import { cashService, CashService, cloudService, CloudService, JwtPayloadType, notificationService, NotificationService, tokenService, TokenService } from "../../common/services";
import { IFile } from "../../common/types";
import { ACCESS_TOKEN_EXPIRES_IN } from "../../config";
import { HUser } from "../../db/model";
import { AcceptFriendRequestDto, sendFriendRequestDto, UpdateDto } from "./dto/user.dto";


export class UserService {
    private userRepository: UserRepository
    private friendRepository: FriendRepository
    private cashService: CashService
    private tokenService: TokenService
    private cloudService: CloudService
    private followRepository: FollowRepository
    private notificationService: NotificationService
    constructor() {
        this.notificationService = notificationService
        this.cloudService = cloudService
        this.cashService = cashService
        this.tokenService = tokenService
        this.userRepository = new UserRepository()
        this.followRepository = new FollowRepository()
        this.friendRepository = new FriendRepository()
    }
    async profileUpdate(data: UpdateDto, user: HUser) {
        if (data.phone) {
            if (data.phone == await decrypt(user.phone as string)) {
                delete data.phone
            } else {

                data.phone = await encrypt(data.phone)
            }
        }
        const update = await this.userRepository.findOneAndUpdate({
            filter: {
                id: user._id
            },
            update: {
                ...data
            }
        })
        console.log(
            { update }
        );

        return update
    }
    async profileImage({ Originalname, ContentType }: { Originalname: string, ContentType: string }, user: HUser): Promise<string> {
        const oldImage = user.image
        const { Key, url } = await this.cloudService.createPreSignedUploadAssetLink({
            Originalname,
            ContentType,
            path: `User/${user._id.toString()}/profile`
        })
        // await user.save()
        //lamb fn هى الى اتعمل الشغل وهتتاكد ان اللينك فيه صوره
        return url
    }
    // async profileImage(file: IFile, user: HUser): Promise<IUser> {
    //     const oldImage = user.image
    //     user.image = await this.cloudService.uploadAsset({
    //         file,
    //         path: `User/${user._id.toString()}/profile`
    //     })
    //     user.save()
    //     if (oldImage?.length) {
    //         await this.cloudService.deleteAsset({ Key: oldImage })
    //     }
    //     // await this.cloudService.deleteFolderByPrefix({Prefix:`User/${user._id.toString()}`})
    //     return user.toJSON()
    // }
    async profileCoverImage(files: IFile[], user: HUser): Promise<IUser> {
        const oldCover = user.coverImage || []
        user.coverImage = await this.cloudService.uploadAssets({
            files,
            path: `User/${user._id.toString()}/profile/cover`
        })
        user.save()
        if (oldCover?.length) {
            await this.cloudService.deleteAssets({ Keys: oldCover })
        }

        return user.toJSON()
    }

    async rotateToken(user: HUser, payload: JwtPayloadType, issuer: string, FCM: string) {
        const accessExpires = (payload.iat + ACCESS_TOKEN_EXPIRES_IN) * 1000
        const currentTime = Date.now() + (3 * 60000)
        if (currentTime < accessExpires) {
            throw new ConflictException("sorry we can not create now login credentials while current access token stilled within  valid")
        }
        if (!FCM) throw new BadRequestException("FCM is not found")
        const data = await this.tokenService.createLoginCredentials({ user, issuer })
        await this.tokenService.createRevokeToken({ payload })
        await this.notificationService.removeFCM({
            userId: user._id,
            FCM
        })


        return data
    }
    async follow(user: HUser, followingId: string) {
        // console.log(followingId);

        const existUser = await this.userRepository.findOne({
            filter: {
                _id: followingId
            }
        })

        if (!existUser) {
            throw new BadRequestException("user is not exist")
        }
        if (user._id.toString() === followingId.toString()) {
            throw new BadRequestException("no follow is your self")
        }

        const reFollow = await this.followRepository.findOne({
            filter: {
                followerId: user._id,
                followingId
            }
        })

        if (reFollow) {
            throw new BadRequestException("Already following this user")

        }

        const follow = await this.followRepository.create({
            data: {
                followerId: user._id,
                followingId
            }
        })

        return follow

    }
    async unfollow(user: HUser, followingId: string) {
        console.log(followingId);

        const existUser = await this.userRepository.findOne({
            filter: {
                _id: followingId
            }
        })

        if (!existUser) {
            throw new BadRequestException("user is not exist")
        }
        if (user._id.toString() === followingId.toString()) {
            throw new BadRequestException("no follow is your self")
        }
        const unfollowResult = await this.followRepository.deleteOne({
            filter: {
                followerId: user._id,
                followingId
            }
        });

        if (!unfollowResult.deletedCount) {
            throw new BadRequestException("you are not following this user");
        }
        return unfollowResult
    }

    async sendFriendRequest({ receiverId, note }: sendFriendRequestDto, user: HUser): Promise<IFriend> {
        if (receiverId.toString() == user._id.toString()) {
            throw new ConflictException("you cannot send friend request to your self")
        }
        const receiver = await this.userRepository.findOne({
            filter: { _id: receiverId }
        })
        if (!receiver) {
            throw new NotFoundException("invalid receiver account")
        }
        const checkRequestDuplicated = await this.friendRepository.findOne({
            filter: {
                senderId: { $in: [user._id, receiverId] },
                receiverId: { $in: [user._id, receiverId] },
            }
        })
        if (checkRequestDuplicated) {
            throw new ConflictException("React already exist")
        }
        const request = await this.friendRepository.create({
            data: {
                senderId: user._id,
                receiverId: receiver._id,
                note
            }
        })
        return request.toJSON()
    }
    async acceptFriendRequest({ friendRequestId }: AcceptFriendRequestDto, user: HUser): Promise<IFriend> {
        const request = await this.friendRepository.findOneAndUpdate({
            filter: {
                _id: friendRequestId,
                status: FriendRequestEnum.PENDING,
                receiverId: user._id
            },
            update: {
                status: FriendRequestEnum.ACCEPTED
            }
        })
        if (!request) {
            throw new NotFoundException("invalid request")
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
        ])
        return request.toJSON()
    }
    async cancelFriendRequest({ friendRequestId }: AcceptFriendRequestDto, user: HUser): Promise<IFriend> {
        const request = await this.friendRepository.findOneAndDelete({

            filter: {
                _id: friendRequestId,
                status: FriendRequestEnum.PENDING,
                $or: [{ receiverId: user._id }, { senderId: user._id }]
            }
        })
        if (!request) {
            throw new NotFoundException("invalid request")
        }
        return request.toJSON()
    }
    async unFriendRequest(friendId: string, user: HUser) {
        const userExist = await this.userRepository.findOne({
            filter: {
                _id: friendId
            }
        })
        if (!userExist) {
            throw new NotFoundException("invalid receiver account")
        }
        const twoUser = await this.friendRepository.findOne({
            filter: {
                status: FriendRequestEnum.ACCEPTED,
                $or: [{ receiverId: user._id, senderId: friendId }, { senderId: user._id, receiverId: friendId }]

            }
        })
        if (!twoUser) {
            throw new NotFoundException("you not friend")
        }

       const [deletedRequest] = await Promise.all([
            this.friendRepository.findOneAndDelete({
                filter: {
                    _id: twoUser._id,
                    status: FriendRequestEnum.ACCEPTED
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
            })])
        return deletedRequest
    }


    async logout(user: HUser, payload: JwtPayloadType, { action = LogoutEnum.DEVISE, FCM }: { action: LogoutEnum, FCM?: string }) {

        if (FCM) {
            const allFCM = await this.notificationService.getFCMs({ userId: user._id })
            if (!allFCM.includes(FCM)) throw new NotFoundException("FCM not exist")
        }

        switch (action) {
            case LogoutEnum.ALL:
                user.changeCredentialsTime = new Date()
                await user.save()
                await this.cashService.del({ key: await this.cashService.keys({ key: await this.tokenService.userBaseRevokeTokenKey({ userId: payload.sub }) }) })
                await this.notificationService.removeFCMUser({
                    userId: user._id,
                })

                break;

            default:
                if (!FCM) throw new BadRequestException("FCM is not found")
                await this.tokenService.createRevokeToken({ payload })
                await this.notificationService.removeFCM({
                    userId: user._id,
                    FCM
                })

                break;
        }
        return
    }

}

//singleton Pattern
export const userService = new UserService()