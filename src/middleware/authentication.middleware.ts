import { NextFunction, Request, Response } from 'express';
import { roleEnum, TokenTypeEnum } from '../common/enum/index.js';
import { ForbiddenException, UnauthorizedException } from '../common/expiation/domain.Exception.js';
import { tokenService } from '../common/services/token.service.js';
import { HUser } from '../db/model/user.model.js';

export const bearerAuth = async ({ req, tokenType = TokenTypeEnum.ACCESS }: { req: Request, tokenType?: TokenTypeEnum }) => {
    const [key, credential] = (req.headers["authorization"]?.split(" ") || []) as [string, string];

    if (key !== "Bearer" || !credential) {
        throw new UnauthorizedException()
    }

    const { user, payload } = await tokenService.decodedToken({ authorization: credential, tokenType })

    req.user = user;
    req.payload = payload;
}
export const authentication = (tokenType = TokenTypeEnum.ACCESS) => {
    return async (req:Request, res:Response, next:NextFunction) => {
        const { authorization } = req.headers
        
         
        if (!authorization) {
            throw new UnauthorizedException( "Unauthorized account" )
        }
        const { user, payload } = await tokenService.decodedToken({ authorization, tokenType }) 
        req.user = user
        req.payload = payload

        next()

    }
}
export const authorization = (accessRole:roleEnum) => {
        
    return async (req:Request, res:Response, next:NextFunction) => {
        if (req.user.role < accessRole) {
            throw new ForbiddenException('forbidden account')
        }

        next()

    }
}
export const GQLAuthorization = async (accessRole:roleEnum,user:HUser) => {   
        if (user.role < accessRole) {
            throw new ForbiddenException('forbidden account')
        }
}
