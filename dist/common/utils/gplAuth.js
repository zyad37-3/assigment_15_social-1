"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GQlAuthentication = exports.getGQlAuthentication = void 0;
const middleware_1 = require("../../middleware");
const enum_1 = require("../enum");
const getGQlAuthentication = async (ctx) => {
    const { user, payload } = ctx.req.raw;
    return { user, payload };
};
exports.getGQlAuthentication = getGQlAuthentication;
const GQlAuthentication = async ({ ctx, tokenType = enum_1.TokenTypeEnum.ACCESS }) => {
    await (0, middleware_1.bearerAuth)({ req: ctx.req, tokenType });
    const { user, payload } = ctx.req;
    return { user, payload };
};
exports.GQlAuthentication = GQlAuthentication;
