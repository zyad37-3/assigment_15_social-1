import { GraphQLEnumType, GraphQLID, GraphQLNonNull } from "graphql";
import { ReactionGQLEnum } from "./post.type.gql";


export const getPost = {
    postId: { type: new GraphQLNonNull(GraphQLID) },
   
}   
export const getReact = {
    postId: { type: new GraphQLNonNull(GraphQLID) },
    reaction:{type:new GraphQLNonNull(ReactionGQLEnum)}
}   