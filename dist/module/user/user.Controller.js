"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../../middleware");
const user_Service_1 = require("./user.Service");
const enum_1 = require("../../common/enum");
const utils_1 = require("../../common/utils");
const multer_1 = require("../../common/utils/multer");
const validator = __importStar(require("./user.validation"));
const router = (0, express_1.Router)({ caseSensitive: true, strict: true });
router.get("/profile", (0, middleware_1.authentication)(), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    return { data: req.user };
}));
router.patch("/profile/update", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validator.updateSchema), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_Service_1.userService.profileUpdate(req.validate.body, req.user);
    return { data: data };
}));
router.patch("/profile_image", (0, middleware_1.authentication)(), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const url = await user_Service_1.userService.profileImage(req.body, req.user);
    return { data: url };
}));
router.patch("/profile_cover_image", (0, middleware_1.authentication)(), (0, middleware_1.uploadMulterUpload)({
    multerMetalware: (0, multer_1.localFileUpload)({ maxFileSize: 3, storageApproach: enum_1.StorageApproachEnum.MEMORY }).array("attachments", 3),
    customPath: "users",
    validation: multer_1.fileValidation.image
}), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const account = await user_Service_1.userService.profileCoverImage(req.files, req.user);
    return { data: account };
}));
router.patch("/rotate_token", (0, middleware_1.authentication)(enum_1.TokenTypeEnum.REFRESH), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_Service_1.userService.rotateToken(req.user, req.payload, (0, utils_1.getIssuer)(req), req.body);
    return { data: data };
}));
router.post("/follow/:followingId", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validator.followSchema), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_Service_1.userService.follow(req.user, req.validate.params.followingId);
    return { data };
}));
router.post("/unfollow/:followingId", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validator.followSchema), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_Service_1.userService.unfollow(req.user, req.validate.params.followingId);
    return { data };
}));
router.patch("/send-friend-request", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validator.sendFriendRequest), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_Service_1.userService.sendFriendRequest(req.body, req.user);
    return { data };
}));
router.patch("/accept-friend-request/:friendRequestId", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validator.acceptFriendRequest), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_Service_1.userService.acceptFriendRequest(req.params, req.user);
    return { data };
}));
router.patch("/cancel-friend-request/:friendRequestId", (0, middleware_1.authentication)(), (0, middleware_1.validation)(validator.acceptFriendRequest), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_Service_1.userService.cancelFriendRequest(req.params, req.user);
    return { data };
}));
router.patch("/unfriend-request/:friendId", (0, middleware_1.authentication)(), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_Service_1.userService.unFriendRequest(req.params.friendId, req.user);
    return { data };
}));
router.post("/logout", (0, middleware_1.authentication)(), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_Service_1.userService.logout(req.user, req.payload, req.body);
    return data;
}));
exports.default = router;
