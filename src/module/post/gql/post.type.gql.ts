import { GraphQLBoolean, GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";
import { userType } from "../../user";
import { PrivacyEnum, ReactionEnum } from "../../../common/enum";
export const PrivacyGQLEnum = new GraphQLEnumType({
    name: "PrivacyGQLEnum",
    values: {
        FRIENDS: { value: PrivacyEnum.FRIENDS },
        ONLY_MY: { value: PrivacyEnum.ONLY_MY },
        PUBLIC: { value: PrivacyEnum.PUBLIC }
    }
})

export const ReactionGQLEnum = new GraphQLEnumType({
    name: "ReactionGQLEnum",
    values: {
        HAPPY: { value: ReactionEnum.HAPPY },
        LIKE: { value: ReactionEnum.LIKE },
        LOVE: { value: ReactionEnum.LOVE },
        SAD: { value: ReactionEnum.SAD },
    }
})


export const getReactionType = new GraphQLObjectType({
    name: "getReactionType_Response",
    fields: {
        _id: { type: new GraphQLNonNull(GraphQLID) },
        userId: { type: new GraphQLNonNull(userType) },
        reaction: { type: new GraphQLNonNull(ReactionGQLEnum) },
        createdAt: { type: GraphQLString },
        updatedAt: { type: GraphQLString },

    }
})
export const getOnePost = new GraphQLObjectType({
    name: "getOnePost_Response",
    fields: {
        _id: { type: new GraphQLNonNull(GraphQLID) },
        folderId: { type: new GraphQLNonNull(GraphQLInt) },
        userId: { type: new GraphQLNonNull(userType) },
        content: { type: new GraphQLNonNull(GraphQLString) },
        attachment: { type: new GraphQLList(GraphQLString) },
        mentions: { type: new GraphQLList(userType) },
        sharedBy: { type: new GraphQLList(userType) },
        privacy: { type: new GraphQLNonNull(PrivacyGQLEnum) },
        reaction: { type: new GraphQLList(getReactionType) },
        allowShare: { type: new GraphQLNonNull(GraphQLBoolean) },
      
        createdAt: { type: GraphQLString },
        updatedAt: { type: GraphQLString },

    }
})

