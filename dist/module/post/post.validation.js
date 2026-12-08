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
exports.updatePost = exports.createPost = exports.list = exports.getPost = exports.reactGQL = exports.react = void 0;
const z = __importStar(require("zod"));
const enum_1 = require("../../common/enum");
const validation_js_1 = require("../../common/utils/validation.js");
const react = (lang) => {
    return z.object({
        params: z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang)
        }),
        body: z.strictObject({
            reaction: z.enum(enum_1.ReactionEnum).default(enum_1.ReactionEnum.LIKE)
        }),
        files: z.array(validation_js_1.generalValidationFields.file(lang)).max(5).optional()
    });
};
exports.react = react;
const reactGQL = (lang) => {
    return z.strictObject({
        postId: validation_js_1.generalValidationFields.id(lang),
        reaction: z.enum(enum_1.ReactionEnum).default(enum_1.ReactionEnum.LIKE),
    });
};
exports.reactGQL = reactGQL;
const getPost = (lang) => {
    return z.strictObject({
        postId: validation_js_1.generalValidationFields.id(lang)
    });
};
exports.getPost = getPost;
const list = (lang) => {
    return z.object({
        query: z.strictObject({
            page: z.coerce.number().min(1),
            limit: z.coerce.number().min(1),
            search: z.string().optional(),
        }),
        files: z.array(validation_js_1.generalValidationFields.file(lang)).max(5).optional()
    });
};
exports.list = list;
const createPost = (lang) => {
    return z.object({
        body: z.strictObject({
            content: z.string().trim().min(2).max(50000).optional(),
            mentions: z.array(validation_js_1.generalValidationFields.id(lang)).min(1).max(5).optional(),
            allowShare: z.stringbool({ truthy: ['true'], falsy: ['false'] }).default(true),
            privacy: z.coerce.number().pipe(z.union([
                z.literal(enum_1.PrivacyEnum.FRIENDS),
                z.literal(enum_1.PrivacyEnum.ONLY_MY),
                z.literal(enum_1.PrivacyEnum.PUBLIC),
            ])).default(enum_1.PrivacyEnum.PUBLIC)
        }),
        files: z.array(validation_js_1.generalValidationFields.file(lang)).max(5).optional()
    }).superRefine((data, ctx) => {
        if (!data.body.content && !data.files?.length) {
            ctx.addIssue({
                code: 'custom',
                path: ['body', 'content'],
                message: 'missing message content'
            });
        }
        if (data.body.mentions?.length) {
            data.body.mentions = [...new Set(data.body.mentions)];
        }
    });
};
exports.createPost = createPost;
const updatePost = (lang) => {
    return z.object({
        params: z.strictObject({
            postId: validation_js_1.generalValidationFields.id(lang)
        }),
        body: z.strictObject({
            content: z.string().trim().min(2).max(50000).optional(),
            removeAttachment: z.array(z.string()).min(1).optional(),
            mentions: z.array(validation_js_1.generalValidationFields.id(lang)).min(1).max(5).optional(),
            removeMentions: z.array(validation_js_1.generalValidationFields.id(lang)).min(1).optional(),
            allowShare: z.stringbool({ truthy: ['true'], falsy: ['false'] }).optional(),
            privacy: z.coerce.number().pipe(z.union([
                z.literal(enum_1.PrivacyEnum.FRIENDS),
                z.literal(enum_1.PrivacyEnum.ONLY_MY),
                z.literal(enum_1.PrivacyEnum.PUBLIC),
            ])).default(enum_1.PrivacyEnum.PUBLIC)
        }),
        files: z.array(validation_js_1.generalValidationFields.file(lang)).max(5).optional()
    }).superRefine((data, ctx) => {
        if (data.body.mentions?.length) {
            data.body.mentions = [...new Set(data.body.mentions)];
        }
        if (data.body.removeMentions?.length) {
            data.body.removeMentions = [...new Set(data.body.removeMentions)];
        }
        if (data.body.removeAttachment?.length) {
            data.body.removeAttachment = [...new Set(data.body.removeAttachment)];
        }
    });
};
exports.updatePost = updatePost;
