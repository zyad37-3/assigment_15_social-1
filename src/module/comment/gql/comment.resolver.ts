import { getGQlAuthentication } from "../../../common/utils"
import { GQLValidation } from "../../../middleware"
import { CommentService, commentService } from "../comment.Service"
import * as validator from "../comment.validation"

export class CommentResolver {
    private commentService: CommentService
    constructor() {
        this.commentService = commentService
    }
    sayHi = (parent: unknown, args: { name: string }) => {
        return { name: args.name }
    }
    OneComment = async (parent: unknown, args: { postId: string }, ctx: any) => {

        console.log(args.postId);        
        const { user } = await getGQlAuthentication(ctx)
        const validationResult = await GQLValidation<{ postId: string }>(validator.getComment, ctx, args)
      const {comments}=  await this.commentService.getPostAndComment(validationResult.postId)
      console.log(comments);
      
      
        return {comments}

    }
}
export const commentResolver = new CommentResolver()