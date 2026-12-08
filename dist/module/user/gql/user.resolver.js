"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userResolver = exports.UserResolver = void 0;
const utils_1 = require("../../../common/utils");
class UserResolver {
    constructor() {
    }
    sayHi = (parent, args) => {
        return { name: args.name };
    };
    profile = async (parent, args, ctx) => {
        const { user } = await (0, utils_1.getGQlAuthentication)(ctx);
        await user.populate({ path: "friends" });
        return user;
    };
}
exports.UserResolver = UserResolver;
exports.userResolver = new UserResolver();
