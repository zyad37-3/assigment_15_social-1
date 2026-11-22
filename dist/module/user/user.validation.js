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
exports.acceptFriendRequest = exports.sendFriendRequest = exports.resetForgotPasswordSchema = exports.resendConfirmEmailSchema = exports.followSchema = exports.updateSchema = void 0;
const z = __importStar(require("zod"));
const enum_1 = require("../../common/enum");
const validation_js_1 = require("../../common/utils/validation.js");
const updateSchema = (lang) => {
    return z.object({
        body: z.strictObject({
            firstName: z.string().min(3).optional(),
            phone: validation_js_1.generalValidationFields.phone(lang).optional(),
            gender: validation_js_1.generalValidationFields.gender(lang).optional(),
        })
    });
};
exports.updateSchema = updateSchema;
const followSchema = (lang) => {
    return z.object({
        params: z.strictObject({
            followingId: validation_js_1.generalValidationFields.id(lang)
        })
    });
};
exports.followSchema = followSchema;
const resendConfirmEmailSchema = (lang) => {
    return z.object({
        body: z.strictObject({
            email: validation_js_1.generalValidationFields.email(lang),
        }),
    });
};
exports.resendConfirmEmailSchema = resendConfirmEmailSchema;
const resetForgotPasswordSchema = (lang) => {
    return z.object({
        body: z.strictObject({
            email: validation_js_1.generalValidationFields.email(lang),
            otp: validation_js_1.generalValidationFields.otp(lang),
            password: validation_js_1.generalValidationFields.password(lang),
            confirmpassword: validation_js_1.generalValidationFields.password(lang),
        }).refine((value) => value.password === value.confirmpassword, {
            error: lang === enum_1.LangEnum.EN ? "Passwords don't match" : "كلمتا المرور غير متطابقتين",
            path: ["confirmpassword"],
        })
    });
};
exports.resetForgotPasswordSchema = resetForgotPasswordSchema;
const sendFriendRequest = (lang) => {
    return z.object({
        body: z.strictObject({
            receiverId: validation_js_1.generalValidationFields.id(lang),
            note: z.string().optional()
        })
    });
};
exports.sendFriendRequest = sendFriendRequest;
const acceptFriendRequest = (lang) => {
    return z.object({
        params: z.strictObject({
            friendRequestId: validation_js_1.generalValidationFields.id(lang),
        })
    });
};
exports.acceptFriendRequest = acceptFriendRequest;
