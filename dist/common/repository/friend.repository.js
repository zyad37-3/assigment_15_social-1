"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRepository = void 0;
const friend_model_1 = require("../../db/model/friend.model");
const base_repository_1 = require("./base.repository");
class FriendRepository extends base_repository_1.DataBaseRepository {
    constructor() {
        super(friend_model_1.FriendModel);
    }
}
exports.FriendRepository = FriendRepository;
