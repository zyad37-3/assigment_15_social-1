"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toGQLError = void 0;
const graphql_1 = require("graphql");
const toGQLError = (error) => {
    throw new graphql_1.GraphQLError(error.message, {
        extensions: {
            status: error.status,
            cause: error.cause,
            stack: error.stack
        }
    });
};
exports.toGQLError = toGQLError;
