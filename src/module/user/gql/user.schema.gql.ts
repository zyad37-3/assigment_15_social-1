
import { GraphQLBoolean, GraphQLEnumType, GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql";
import { genderEnum } from "../../../common/enum";

import * as userGqlType from "./user.type.gql"
import * as userGqlArgs from "./user.args.gql"
import { UserResolver, userResolver } from "./user.resolver";




export class UserGQlSchema {
    private userResolver: UserResolver
    constructor() {
        this.userResolver = userResolver
    }

    registerQuery() {
        return {
            // welcome: ({
            //     type: GraphQLBoolean,
            //     args: {

            //         gender: {
            //             type: new GraphQLEnumType({
            //                 name: 'gender_enum',
            //                 values: {
            //                     MALE: { value: genderEnum.MALE },
            //                     FEMALE: { value: genderEnum.FEMALE },

            //                 },
            //             }),
            //             defaultValue: false

            //         }
            //     },
            //     resolve: async (parent: unknown, args: { gender: genderEnum }): Promise<boolean> => {
            //         console.log(args);

            //         return true
            //     }
            // }),

            sayHi: ({
                type: userGqlType.sayHiType,
                args: userGqlArgs.sayHiArgs,
                resolve: userResolver.sayHi
            }),
            profile: ({
                type: userGqlType.userType,

                resolve:this.userResolver.profile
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
export const userGQlSchema = new UserGQlSchema()