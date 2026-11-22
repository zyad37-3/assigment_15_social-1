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
exports.updatePost = exports.createPost = void 0;
const z = __importStar(require("zod"));
const enum_1 = require("../../common/enum");
const validation_js_1 = require("../../common/utils/validation.js");
const createPost = (lang) => {
    return z.object({
        body: z.strictObject({
            content: z.string().trim().min(2).max(50000).optional(),
            mentions: z.array(validation_js_1.generalValidationFields.id(lang)).min(1).max(5).optional(),
            allowShare: z.coerce.boolean().default(true),
            privacy: z.coerce.number().default(enum_1.PrivacyEnum.PUBLIC)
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
        if (!Object.values(enum_1.PrivacyEnum).includes(data.body.privacy)) {
            ctx.addIssue({
                code: 'custom',
                path: ["privacy"],
                message: "invalid privacy"
            });
        }
    });
};
exports.createPost = createPost;
const updatePost = (lang) => {
    return z.object({
        body: z.strictObject({
            content: z.string().trim().min(2).max(50000).optional(),
        }),
        files: z.array(validation_js_1.generalValidationFields.file(lang)).max(5).optional()
    });
};
exports.updatePost = updatePost;
