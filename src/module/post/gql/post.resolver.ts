
import { ReactionEnum, roleEnum } from '../../../common/enum';
import { getGQlAuthentication } from '../../../common/utils';
import { HUser } from '../../../db/model';
import { GQLAuthorization, GQLValidation } from '../../../middleware';
import { postService, PostService } from './../post.Service';
import * as validator from "../post.validation"
import { GraphQLError } from 'graphql';
export class PostResolver {
    private postService: PostService
    constructor() {
        this.postService = postService

    }
    getPost = async (parent: unknown, args: { postId: string}, ctx: any) => {
        // console.log({ ctx });
        // console.log(ctx.req.headers.authorization);
        // console.log({ req: ctx.req, ctx, raw: ctx.req.raw });
        // ctx.req.raw تسهيلا بدل معمل 
        const { user, payload } = await getGQlAuthentication(ctx)
        //main in middleware حل افضل فى 
        // const { user, payload } = await GQlAuthentication({ ctx })
        const validationResult = await GQLValidation<{ postId: string }>(validator.getPost, ctx, args)

        await GQLAuthorization(roleEnum.USER, user)
        return await this.postService.getPost(validationResult.postId, { user } as any)

    }

    
    react = async (parent: unknown, args: { postId: string,reaction:ReactionEnum  }, ctx: any) => {
        const { user, payload } = await getGQlAuthentication(ctx)
        const validationResult = await GQLValidation<{ postId: string,reaction:ReactionEnum }>(validator.reactGQL, ctx, args)

        await GQLAuthorization(roleEnum.USER, user)
        return await this.postService.react({postId:validationResult.postId} ,{reaction:validationResult.reaction},user )

    }
}
export const postResolver = new PostResolver()