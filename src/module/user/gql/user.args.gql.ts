import { GraphQLID, GraphQLNonNull, GraphQLString } from "graphql";


export const sayHiArgs = {
    name: { type: GraphQLString }
}
export const profile = {
    postId: { type: new GraphQLNonNull(GraphQLID) }
}