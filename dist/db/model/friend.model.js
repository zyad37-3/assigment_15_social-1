"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendModel = exports.friendSchema = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const enum_1 = require("../../common/enum");
exports.friendSchema = new mongoose_1.default.Schema({
    receiverId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
    },
    senderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
    },
    note: {
        type: String,
    },
    status: {
        type: String,
        enum: enum_1.FriendRequestEnum,
        default: enum_1.FriendRequestEnum.PENDING,
        required: true
    }
}, {
    timestamps: true
});
exports.FriendModel = mongoose_1.default.models.Friend || mongoose_1.default.model("Friend", exports.friendSchema);
