import { GraphQLField, GraphQLID, GraphQLList, GraphQLNonNull, GraphQLString } from "graphql";


export const sayHiArgs = {
    name: { type: GraphQLString }
}
export const OneCommentArgs = {
    postId: { type: new GraphQLNonNull(GraphQLID) },
}