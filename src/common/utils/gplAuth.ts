import { HUser } from "../../db/model";
import { bearerAuth } from "../../middleware";
import { TokenTypeEnum } from "../enum";
import { JwtPayloadType } from "../services";

export const getGQlAuthentication = async (ctx: any) => {
    const { user ,payload} = ctx.req.raw
    
    return { user ,payload} 
}
export const GQlAuthentication = async ({ ctx, tokenType = TokenTypeEnum.ACCESS }: { ctx: any, tokenType?: TokenTypeEnum }): Promise<{ user: HUser, payload: JwtPayloadType }> => {
    //metalware authentication زى  method عشان مككررهاش كل مره انده فى 
    await bearerAuth({ req: ctx.req, tokenType })
    const { user, payload } = ctx.req
    return { user, payload }
} 
