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
exports.postResolver = exports.PostResolver = void 0;
const enum_1 = require("../../../common/enum");
const utils_1 = require("../../../common/utils");
const middleware_1 = require("../../../middleware");
const post_Service_1 = require("./../post.Service");
const validator = __importStar(require("../post.validation"));
class PostResolver {
    postService;
    constructor() {
        this.postService = post_Service_1.postService;
    }
    getPost = async (parent, args, ctx) => {
        const { user, payload } = await (0, utils_1.getGQlAuthentication)(ctx);
        const validationResult = await (0, middleware_1.GQLValidation)(validator.getPost, ctx, args);
        await (0, middleware_1.GQLAuthorization)(enum_1.roleEnum.USER, user);
        return await this.postService.getPost(validationResult.postId, { user });
    };
    react = async (parent, args, ctx) => {
        const { user, payload } = await (0, utils_1.getGQlAuthentication)(ctx);
        const validationResult = await (0, middleware_1.GQLValidation)(validator.reactGQL, ctx, args);
        await (0, middleware_1.GQLAuthorization)(enum_1.roleEnum.USER, user);
        return await this.postService.react({ postId: validationResult.postId }, { reaction: validationResult.reaction }, user);
    };
}
exports.PostResolver = PostResolver;
exports.postResolver = new PostResolver();
