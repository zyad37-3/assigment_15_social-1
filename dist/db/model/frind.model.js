"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationModel = exports.notificationSchema = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const notificationTargetEnum_1 = require("../../common/enum/notificationTargetEnum");
exports.notificationSchema = new mongoose_1.default.Schema({
    recipient_id: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    sender_id: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    type: {
        type: String,
        required: true
    },
    target_id: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        refPath: "target_model",
        required: true
    },
    target_model: {
        type: String,
        enum: notificationTargetEnum_1.NotificationTargetEnum,
        required: true
    },
    is_read: {
        type: Boolean,
        default: false
    },
}, {
    timestamps: true
});
exports.NotificationModel = mongoose_1.default.models.Notification || mongoose_1.default.model("Notification", exports.notificationSchema);
