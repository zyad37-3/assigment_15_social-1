"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getReact = exports.getPost = void 0;
const graphql_1 = require("graphql");
const post_type_gql_1 = require("./post.type.gql");
exports.getPost = {
    postId: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
};
exports.getReact = {
    postId: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
    reaction: { type: new graphql_1.GraphQLNonNull(post_type_gql_1.ReactionGQLEnum) }
};
