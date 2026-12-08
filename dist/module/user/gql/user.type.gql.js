"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userType = exports.roleGQLEnum = exports.genderGQLEnum = exports.AccountStatusGQLEnum = exports.sayHiType = void 0;
const graphql_1 = require("graphql");
const enum_1 = require("../../../common/enum");
exports.sayHiType = new graphql_1.GraphQLObjectType({
    name: "sayHiType_GqlResponse",
    fields: {
        name: { type: graphql_1.GraphQLString },
    }
});
exports.AccountStatusGQLEnum = new graphql_1.GraphQLEnumType({
    name: "AccountStatusGQLEnum",
    values: {
        ACTIVE: { value: enum_1.AccountStatusEnum.ACTIVE },
        ARCHIVE: { value: enum_1.AccountStatusEnum.ARCHIVE },
    }
});
exports.genderGQLEnum = new graphql_1.GraphQLEnumType({
    name: "genderGQLEnum",
    values: {
        MALE: { value: enum_1.genderEnum.MALE },
        FEMALE: { value: enum_1.genderEnum.FEMALE }
    }
});
exports.roleGQLEnum = new graphql_1.GraphQLEnumType({
    name: "roleGQLEnum",
    values: {
        ADMIN: { value: enum_1.roleEnum.ADMIN },
        USER: { value: enum_1.roleEnum.USER }
    }
});
exports.userType = new graphql_1.GraphQLObjectType({
    name: "getProfile_GqlResponse",
    fields: () => {
        return {
            _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
            firstName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            lastName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            userName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            email: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            password: { type: graphql_1.GraphQLString },
            phone: { type: graphql_1.GraphQLString },
            DOB: { type: graphql_1.GraphQLString },
            confirmEmail: { type: graphql_1.GraphQLString },
            image: { type: graphql_1.GraphQLString },
            coverImage: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
            changeCredentialsTime: { type: graphql_1.GraphQLString },
            createdAt: { type: graphql_1.GraphQLString },
            updatedAt: { type: graphql_1.GraphQLString },
            changeStatusAt: { type: graphql_1.GraphQLString },
            status: { type: new graphql_1.GraphQLNonNull(exports.AccountStatusGQLEnum) },
            gender: { type: new graphql_1.GraphQLNonNull(exports.genderGQLEnum) },
            role: { type: new graphql_1.GraphQLNonNull(exports.roleGQLEnum) },
            friends: { type: new graphql_1.GraphQLList(exports.userType) }
        };
    }
});
