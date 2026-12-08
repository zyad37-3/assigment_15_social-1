import { GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";
import { AccountStatusEnum, genderEnum, roleEnum } from "../../../common/enum";
import { getOnePost, getReactionType } from "../../post/gql/post.type.gql";
import { userType } from "../../user";


export const sayHiType = new GraphQLObjectType({
    name: "sayHiType_GqlResponse",
    fields: {
        name: { type: GraphQLString },

    }
})


export const CommentType: GraphQLObjectType = new GraphQLObjectType({
    name: "CommentType_GqlResponse",
    // friends على populate عشان اعمل  lazy loading انا كدا عملت 
    fields:  {
       
            

            _id: { type: new GraphQLNonNull(GraphQLID) },
            folderId: { type: GraphQLInt },
            postId: { type: new GraphQLNonNull(getOnePost) },
            userId: { type: new GraphQLNonNull(userType) },
            commentId:{type: GraphQLID},
            attachment: { type: new GraphQLList(GraphQLString) },
            content: { type: GraphQLString },
            reaction: { type: new GraphQLList(getReactionType) },
            mentions: { type: new GraphQLNonNull(userType) },

            createdAt: { type: GraphQLString },
            updatedAt: { type: GraphQLString },
        
    }
})
export const OneCommentType: GraphQLObjectType = new GraphQLObjectType({
    name: "OneCommentArgs_GqlResponse",
    // friends على populate عشان اعمل  lazy loading انا كدا عملت 
    fields:{
        comments:{type:new GraphQLList(CommentType)}
    }
})
