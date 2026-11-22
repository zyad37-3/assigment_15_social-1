"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.followModel = exports.followSchema = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
exports.followSchema = new mongoose_1.default.Schema({
    followerId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    followingId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {
    timestamps: true
});
exports.followSchema.index({ followingId: 1, followerId: 1 }, { unique: true });
exports.followSchema.index({ followerId: 1, followingId: 1 });
exports.followModel = mongoose_1.default.models.Follow || mongoose_1.default.model("Follow", exports.followSchema);
