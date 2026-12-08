"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OneCommentType = exports.CommentType = exports.sayHiType = void 0;
const graphql_1 = require("graphql");
const post_type_gql_1 = require("../../post/gql/post.type.gql");
const user_1 = require("../../user");
exports.sayHiType = new graphql_1.GraphQLObjectType({
    name: "sayHiType_GqlResponse",
    fields: {
        name: { type: graphql_1.GraphQLString },
    }
});
exports.CommentType = new graphql_1.GraphQLObjectType({
    name: "CommentType_GqlResponse",
    fields: {
        _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
        folderId: { type: graphql_1.GraphQLInt },
        postId: { type: new graphql_1.GraphQLNonNull(post_type_gql_1.getOnePost) },
        userId: { type: new graphql_1.GraphQLNonNull(user_1.userType) },
        commentId: { type: graphql_1.GraphQLID },
        attachment: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
        content: { type: graphql_1.GraphQLString },
        reaction: { type: new graphql_1.GraphQLList(post_type_gql_1.getReactionType) },
        mentions: { type: new graphql_1.GraphQLNonNull(user_1.userType) },
        createdAt: { type: graphql_1.GraphQLString },
        updatedAt: { type: graphql_1.GraphQLString },
    }
});
exports.OneCommentType = new graphql_1.GraphQLObjectType({
    name: "OneCommentArgs_GqlResponse",
    fields: {
        comments: { type: new graphql_1.GraphQLList(exports.CommentType) }
    }
});
