
import * as postType from "./post.type.gql"
import * as postArgs from "./post.args.gql"
import { postResolver } from "./post.resolver";
export class PostGQlSchema {
    constructor() { }
    registerQuery() {
        return {

            getPost: {
                type: postType.getOnePost,
                args: postArgs.getPost,
                resolve: postResolver.getPost
            }


        }
    }
    registerMutation() {
        return {

            reaction: {
                type: postType.getOnePost,
                args: postArgs.getReact,
                resolve: postResolver.react

            }
        }
    }
}
export const postGQlSchema = new PostGQlSchema()