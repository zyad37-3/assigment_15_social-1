"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.schema = void 0;
const graphql_1 = require("graphql");
const user_1 = require("../user");
const post_1 = require("../post");
const gql_1 = require("../comment/gql");
const query = new graphql_1.GraphQLObjectType({
    name: 'Root_Schema_query',
    description: 'type optional',
    fields: {
        ...user_1.userGQlSchema.registerQuery(),
        ...post_1.postGQlSchema.registerQuery(),
        ...gql_1.commentGQlSchema.registerQuery(),
    }
});
const mutation = new graphql_1.GraphQLObjectType({
    name: 'Root_Schema_mutation',
    description: 'type optional',
    fields: {
        ...user_1.userGQlSchema.registerMutation(),
        ...post_1.postGQlSchema.registerMutation(),
    }
});
exports.schema = new graphql_1.GraphQLSchema({ query, mutation });
