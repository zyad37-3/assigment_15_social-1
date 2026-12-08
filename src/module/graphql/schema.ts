import {  GraphQLObjectType, GraphQLSchema } from "graphql";
import { userGQlSchema } from "../user";
import { postGQlSchema } from "../post";
import { commentGQlSchema } from "../comment/gql";

const query = new GraphQLObjectType({
    name: 'Root_Schema_query',
    description: 'type optional',
    fields: {
        ...userGQlSchema.registerQuery(),
        ...postGQlSchema.registerQuery(),
        ...commentGQlSchema.registerQuery(),
    }
});
const mutation = new GraphQLObjectType({
    name: 'Root_Schema_mutation',
    description: 'type optional',
    fields: {
        ...userGQlSchema.registerMutation(),
        ...postGQlSchema.registerMutation(),
    }
});

export const schema = new GraphQLSchema({ query, mutation })
