import { NextFunction, Request, Response, Router } from "express";

import { IResponse, IUser } from "../../common/interface";
// import * as validator from "./authentication.validation";
import { authentication, authorization, responseFormatter, uploadMulterUpload, validation } from "../../middleware";
import { userService } from './user.Service';
import { StorageApproachEnum, TokenTypeEnum } from "../../common/enum";
import { getIssuer } from "../../common/utils";
import { fileValidation, localFileUpload } from "../../common/utils/multer";
import { IFile } from "../../common/types";
import * as validator from "./user.validation"
import { AcceptFriendRequestDto } from "./dto/user.dto";

const router = Router({ caseSensitive: true, strict: true });

router.get("/profile",
    authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IUser>> => {
            // const data = await authService.signup(req.validate.body)
            return { data: req.user }
        }))

router.patch("/profile/update",
    authentication(),
    validation(validator.updateSchema),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {


            const data = await userService.profileUpdate(req.validate.body, req.user)

            return { data: data }
        }))
//pre signed url بطريقة 
router.patch("/profile_image",
    authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<string>> => {
            const url = await userService.profileImage(req.body, req.user)
            return { data: url }
        }))
// router.patch("/profile_image",
//     authentication(),
//     uploadMulterUpload({
//         multerMetalware: localFileUpload({ maxFileSize: 3, storageApproach: StorageApproachEnum.MEMORY }).single("attachment"),
//         customPath: "users",
//         validation: fileValidation.image
//     }),
//     responseFormatter(
//         async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IUser>> => {
//             const account = await userService.profileImage(req.file as IFile, req.user)
//             return { data:account }
//         }))

router.patch("/profile_cover_image",
    authentication(),
    uploadMulterUpload({
        multerMetalware: localFileUpload({ maxFileSize: 3, storageApproach: StorageApproachEnum.MEMORY }).array("attachments", 3),
        customPath: "users",
        validation: fileValidation.image
    }),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IUser>> => {
            const account = await userService.profileCoverImage(req.files as IFile[], req.user)
            return { data: account }
        }))
router.patch("/rotate_token",
    authentication(TokenTypeEnum.REFRESH),
    responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
        const data = await userService.rotateToken(req.user, req.payload, getIssuer(req), req.body)
        return { data: data }
    })
)
router.post("/follow/:followingId",
    authentication(),
    validation(validator.followSchema),
    responseFormatter(async (req: Request, res: Response, next: NextFunction) => {

        const data = await userService.follow(req.user, req.validate.params.followingId)
        return { data }
    })
)
router.post("/unfollow/:followingId",
    authentication(),
    validation(validator.followSchema),
    responseFormatter(async (req: Request, res: Response, next: NextFunction) => {

        const data = await userService.unfollow(req.user, req.validate.params.followingId)
        return { data }
    })
)


router.patch("/send-friend-request",
    authentication(),
    validation(validator.sendFriendRequest),
    responseFormatter(async (req: Request, res: Response, next: NextFunction) => {

        const data = await userService.sendFriendRequest(req.body, req.user)
        return { data }
    })
)
router.patch("/accept-friend-request/:friendRequestId",
    authentication(),
    validation(validator.acceptFriendRequest),
    responseFormatter(async (req: Request, res: Response, next: NextFunction) => {

        const data = await userService.acceptFriendRequest(req.params as AcceptFriendRequestDto, req.user)
        return { data }
    })
)
router.patch("/cancel-friend-request/:friendRequestId",
    authentication(),
    validation(validator.acceptFriendRequest),
    responseFormatter(async (req: Request, res: Response, next: NextFunction) => {

        const data = await userService.cancelFriendRequest(req.params as AcceptFriendRequestDto, req.user)
        return { data }
    })
)
router.patch("/unfriend-request/:friendId",
    authentication(),
    
    responseFormatter(async (req: Request, res: Response, next: NextFunction) => {

        const data = await userService.unFriendRequest(req.params.friendId  as string, req.user)
        return { data }
    })
)

router.post("/logout",
    authentication(),
    responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
        const data = await userService.logout(req.user, req.payload, req.body)
        return data
    })
)

export default router
