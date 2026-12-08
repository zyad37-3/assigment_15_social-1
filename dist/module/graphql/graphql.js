"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.schema = void 0;
const graphql_1 = require("graphql");
const enum_1 = require("../../common/enum");
exports.schema = new graphql_1.GraphQLSchema({
    query: new graphql_1.GraphQLObjectType({
        name: 'Root_Schema',
        description: 'type optional',
        fields: {
            sayHello: ({
                type: graphql_1.GraphQLString,
                description: 'say hello is your name and return',
                resolve: () => {
                    return 'hello';
                }
            }),
            welcome: ({
                type: graphql_1.GraphQLBoolean,
                args: {
                    gender: {
                        type: new graphql_1.GraphQLEnumType({
                            name: 'gender_enum',
                            values: {
                                MALE: { value: enum_1.genderEnum.MALE },
                                FEMALE: { value: enum_1.genderEnum.FEMALE },
                            },
                        }),
                        defaultValue: false
                    }
                },
                resolve: async (parent, args) => {
                    console.log(args);
                    return true;
                }
            }),
        }
    }),
    mutation: new graphql_1.GraphQLObjectType({
        name: 'Root_Schema',
        description: 'type optional',
        fields: {
            sayHello: ({
                type: graphql_1.GraphQLString,
                description: 'say hello is your name and return',
                resolve: () => {
                    return 'hello';
                }
            }),
            welcome: ({
                type: graphql_1.GraphQLBoolean,
                args: {
                    gender: {
                        type: new graphql_1.GraphQLEnumType({
                            name: 'gender_enum',
                            values: {
                                MALE: { value: enum_1.genderEnum.MALE },
                                FEMALE: { value: enum_1.genderEnum.FEMALE },
                            },
                        }),
                        defaultValue: false
                    }
                },
                resolve: async (parent, args) => {
                    console.log(args);
                    return true;
                }
            }),
        }
    }),
});
