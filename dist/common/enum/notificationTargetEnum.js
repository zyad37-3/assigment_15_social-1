"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationTypeEnum = exports.NotificationTargetEnum = void 0;
var NotificationTargetEnum;
(function (NotificationTargetEnum) {
    NotificationTargetEnum["USER"] = "User";
    NotificationTargetEnum["POST"] = "Post";
    NotificationTargetEnum["COMMENT"] = "Comment";
})(NotificationTargetEnum || (exports.NotificationTargetEnum = NotificationTargetEnum = {}));
var NotificationTypeEnum;
(function (NotificationTypeEnum) {
    NotificationTypeEnum["FOLLOW"] = "FOLLOW";
    NotificationTypeEnum["LIKE"] = "LIKE";
    NotificationTypeEnum["COMMENT"] = "COMMENT";
    NotificationTypeEnum["MENTION"] = "MENTION";
})(NotificationTypeEnum || (exports.NotificationTypeEnum = NotificationTypeEnum = {}));
