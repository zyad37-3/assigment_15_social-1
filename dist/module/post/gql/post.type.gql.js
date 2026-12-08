"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOnePost = exports.getReactionType = exports.ReactionGQLEnum = exports.PrivacyGQLEnum = void 0;
const graphql_1 = require("graphql");
const user_1 = require("../../user");
const enum_1 = require("../../../common/enum");
exports.PrivacyGQLEnum = new graphql_1.GraphQLEnumType({
    name: "PrivacyGQLEnum",
    values: {
        FRIENDS: { value: enum_1.PrivacyEnum.FRIENDS },
        ONLY_MY: { value: enum_1.PrivacyEnum.ONLY_MY },
        PUBLIC: { value: enum_1.PrivacyEnum.PUBLIC }
    }
});
exports.ReactionGQLEnum = new graphql_1.GraphQLEnumType({
    name: "ReactionGQLEnum",
    values: {
        HAPPY: { value: enum_1.ReactionEnum.HAPPY },
        LIKE: { value: enum_1.ReactionEnum.LIKE },
        LOVE: { value: enum_1.ReactionEnum.LOVE },
        SAD: { value: enum_1.ReactionEnum.SAD },
    }
});
exports.getReactionType = new graphql_1.GraphQLObjectType({
    name: "getReactionType_Response",
    fields: {
        _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
        userId: { type: new graphql_1.GraphQLNonNull(user_1.userType) },
        reaction: { type: new graphql_1.GraphQLNonNull(exports.ReactionGQLEnum) },
        createdAt: { type: graphql_1.GraphQLString },
        updatedAt: { type: graphql_1.GraphQLString },
    }
});
exports.getOnePost = new graphql_1.GraphQLObjectType({
    name: "getOnePost_Response",
    fields: {
        _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
        folderId: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLInt) },
        userId: { type: new graphql_1.GraphQLNonNull(user_1.userType) },
        content: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        attachment: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
        mentions: { type: new graphql_1.GraphQLList(user_1.userType) },
        sharedBy: { type: new graphql_1.GraphQLList(user_1.userType) },
        privacy: { type: new graphql_1.GraphQLNonNull(exports.PrivacyGQLEnum) },
        reaction: { type: new graphql_1.GraphQLList(exports.getReactionType) },
        allowShare: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLBoolean) },
        createdAt: { type: graphql_1.GraphQLString },
        updatedAt: { type: graphql_1.GraphQLString },
    }
});
