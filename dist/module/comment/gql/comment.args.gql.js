"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OneCommentArgs = exports.sayHiArgs = void 0;
const graphql_1 = require("graphql");
exports.sayHiArgs = {
    name: { type: graphql_1.GraphQLString }
};
exports.OneCommentArgs = {
    postId: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
};
