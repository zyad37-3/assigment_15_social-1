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
const validator = __importStar(require("./comment.validation"));
const multer_1 = require("../../common/utils/multer");
const enum_1 = require("../../common/enum");
const comment_Service_1 = require("./comment.Service");
const router = (0, express_1.Router)({ caseSensitive: true, strict: true });
router.post("/", (0, middleware_1.authentication)(), (0, middleware_1.uploadMulterUpload)({
    multerMetalware: (0, multer_1.localFileUpload)({ maxFileSize: 3, storageApproach: enum_1.StorageApproachEnum.MEMORY }).array("attachment"),
    customPath: "users",
    isRequired: false,
    validation: multer_1.fileValidation.image
}), (0, middleware_1.validation)(validator.createComment), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    console.log({ body: req.validate.body });
    const data = await comment_Service_1.commentService.createComment(req.validate.body, req.files, req.user);
    return { data };
}));
router.post("/reply", (0, middleware_1.authentication)(), (0, middleware_1.uploadMulterUpload)({
    multerMetalware: (0, multer_1.localFileUpload)({ maxFileSize: 3, storageApproach: enum_1.StorageApproachEnum.MEMORY }).array("attachment"),
    customPath: "users",
    isRequired: false,
    validation: multer_1.fileValidation.image
}), (0, middleware_1.validation)(validator.replyComment), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    console.log({ body: req.validate.body });
    const data = await comment_Service_1.commentService.replyComment(req.validate.body, req.files, req.user);
    return { data };
}));
router.get("/getPosts/:postId", (0, middleware_1.authentication)(), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await comment_Service_1.commentService.getPostAndComment(req.params.postId);
    return { data: data };
}));
router.get("/:commentId", (0, middleware_1.authentication)(), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await comment_Service_1.commentService.getCommentById(req.params.commentId);
    return { data: data };
}));
router.delete("/:commentId", (0, middleware_1.authentication)(), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await comment_Service_1.commentService.deleteComment(req.params.commentId, req.user);
    return { data: data };
}));
router.patch("/:commentId", (0, middleware_1.authentication)(), (0, middleware_1.uploadMulterUpload)({
    multerMetalware: (0, multer_1.localFileUpload)({ maxFileSize: 3, storageApproach: enum_1.StorageApproachEnum.MEMORY }).array("attachment"),
    customPath: "users",
    isRequired: false,
    validation: multer_1.fileValidation.image
}), (0, middleware_1.validation)(validator.updateComment), (0, middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await comment_Service_1.commentService.updateComment(req.params.commentId, req.validate.body, req.files, req.user);
    console.log(req.validate.body);
    console.log(req.files);
    return { data };
}));
exports.default = router;
