"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowRepository = void 0;
const model_1 = require("../../db/model");
const base_repository_1 = require("./base.repository");
class FollowRepository extends base_repository_1.DataBaseRepository {
    constructor() {
        super(model_1.followModel);
    }
}
exports.FollowRepository = FollowRepository;
