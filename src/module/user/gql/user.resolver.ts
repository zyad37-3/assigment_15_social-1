import { getGQlAuthentication } from "../../../common/utils"
import { populate } from 'dotenv';


export class UserResolver {
    constructor() {

    }
    sayHi = (parent: unknown, args: { name: string }) => {
        return { name: args.name }
    }
    profile = async (parent: unknown, args: { postId: string }, ctx: any) => {
        const { user } = await getGQlAuthentication(ctx)
        //فاضى objectId  تانية بدل ما يرجع لك الـ  Collection من (Document) بتسمح لك تجيب البيانات المرتبطة بمستند 
        await user.populate({ path: "friends" })
        return user
    }
}
export const userResolver = new UserResolver()