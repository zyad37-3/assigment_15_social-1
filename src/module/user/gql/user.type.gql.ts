import { GraphQLEnumType, GraphQLID, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";
import { AccountStatusEnum, genderEnum, roleEnum } from "../../../common/enum";


export const sayHiType = new GraphQLObjectType({
    name: "sayHiType_GqlResponse",
    fields: {
        name: { type: GraphQLString },

    }
})

export const AccountStatusGQLEnum = new GraphQLEnumType({
    name: "AccountStatusGQLEnum",
    values: {
        ACTIVE: { value: AccountStatusEnum.ACTIVE },
        ARCHIVE: { value: AccountStatusEnum.ARCHIVE },
    }
})
export const genderGQLEnum = new GraphQLEnumType({
    name: "genderGQLEnum",
    values: {
        MALE: { value: genderEnum.MALE },
        FEMALE: { value: genderEnum.FEMALE }
    }
})
export const roleGQLEnum = new GraphQLEnumType({
    name: "roleGQLEnum",
    values: {
        ADMIN: { value: roleEnum.ADMIN },
        USER: { value: roleEnum.USER }
    }
})

export const userType: GraphQLObjectType = new GraphQLObjectType({
    name: "getProfile_GqlResponse",
    // friends على populate عشان اعمل  lazy loading انا كدا عملت 
    fields: () => {
        return {
            _id: { type: new GraphQLNonNull(GraphQLID) },
            firstName: { type: new GraphQLNonNull(GraphQLString) },
            lastName: { type: new GraphQLNonNull(GraphQLString) },
            userName: { type: new GraphQLNonNull(GraphQLString) },
            email: { type: new GraphQLNonNull(GraphQLString) },
            password: { type: GraphQLString },
            phone: { type: GraphQLString },


            DOB: { type: GraphQLString },
            confirmEmail: { type: GraphQLString },
            image: { type: GraphQLString },
            coverImage: { type: new GraphQLList(GraphQLString) },
            changeCredentialsTime: { type: GraphQLString },
            createdAt: { type: GraphQLString },
            updatedAt: { type: GraphQLString },
            changeStatusAt: { type: GraphQLString },

            status: { type: new GraphQLNonNull(AccountStatusGQLEnum) },
            gender: { type: new GraphQLNonNull(genderGQLEnum) },
            role: { type: new GraphQLNonNull(roleGQLEnum) },

            friends: { type:new GraphQLList(userType) }

        }
    }
})
