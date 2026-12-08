import { GraphQLError } from "graphql";
import { ApplicationException } from "./application.Expiation";


export const toGQLError = (error: ApplicationException) => {
    throw new GraphQLError(error.message, {
        extensions: {
            status: error.status,
            cause: error.cause,
            stack:error.stack
        }
    })
}