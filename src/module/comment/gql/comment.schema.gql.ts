
import { GraphQLBoolean, GraphQLEnumType, GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql";
import { genderEnum } from "../../../common/enum";

import * as userGqlType from "./comment.type.gql"
import * as userGqlArgs from "./comment.args.gql"
import { commentResolver,CommentResolver } from "./comment.resolver";




export class CommentGQlSchema {
    private commentResolver: CommentResolver
    constructor() {
        this.commentResolver = commentResolver
    }

    registerQuery() {
        return {
            getOneComment: ({
                type: userGqlType.OneCommentType,
                args:userGqlArgs.OneCommentArgs,
                resolve:this.commentResolver.OneComment
            }),
        }
    }
    registerMutation() {
        return {
            yesHay: ({
                type: GraphQLBoolean,
                args: {

                    gender: {
                        type: new GraphQLEnumType({
                            name: 'gender_enum',
                            values: {
                                MALE: { value: genderEnum.MALE },
                                FEMALE: { value: genderEnum.FEMALE },

                            },
                        }),
                        defaultValue: false

                    }
                },
                resolve: async (parent: unknown, args: { gender: genderEnum }): Promise<boolean> => {
                    console.log(args);

                    return true
                }
            }),
        }
    }
}
export const commentGQlSchema = new CommentGQlSchema()