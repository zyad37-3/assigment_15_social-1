"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GQLAuthorization = exports.authorization = exports.authentication = exports.bearerAuth = void 0;
const index_js_1 = require("../common/enum/index.js");
const domain_Exception_js_1 = require("../common/expiation/domain.Exception.js");
const token_service_js_1 = require("../common/services/token.service.js");
const bearerAuth = async ({ req, tokenType = index_js_1.TokenTypeEnum.ACCESS }) => {
    const [key, credential] = (req.headers["authorization"]?.split(" ") || []);
    if (key !== "Bearer" || !credential) {
        throw new domain_Exception_js_1.UnauthorizedException();
    }
    const { user, payload } = await token_service_js_1.tokenService.decodedToken({ authorization: credential, tokenType });
    req.user = user;
    req.payload = payload;
};
exports.bearerAuth = bearerAuth;
const authentication = (tokenType = index_js_1.TokenTypeEnum.ACCESS) => {
    return async (req, res, next) => {
        const { authorization } = req.headers;
        if (!authorization) {
            throw new domain_Exception_js_1.UnauthorizedException("Unauthorized account");
        }
        const { user, payload } = await token_service_js_1.tokenService.decodedToken({ authorization, tokenType });
        req.user = user;
        req.payload = payload;
        next();
    };
};
exports.authentication = authentication;
const authorization = (accessRole) => {
    return async (req, res, next) => {
        if (req.user.role < accessRole) {
            throw new domain_Exception_js_1.ForbiddenException('forbidden account');
        }
        next();
    };
};
exports.authorization = authorization;
const GQLAuthorization = async (accessRole, user) => {
    if (user.role < accessRole) {
        throw new domain_Exception_js_1.ForbiddenException('forbidden account');
    }
};
exports.GQLAuthorization = GQLAuthorization;
