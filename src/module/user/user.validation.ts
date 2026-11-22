import * as z from "zod"
import { LangEnum } from "../../common/enum"
import { generalValidationFields } from "../../common/utils/validation.js"

export const updateSchema = (lang: LangEnum) => {
    return z.object({
        body: z.strictObject({
            firstName: z.string().min(3).optional(),
            phone: generalValidationFields.phone(lang).optional(),
            gender: generalValidationFields.gender(lang).optional(),
        })
    })
}
export const followSchema = (lang: LangEnum) => {
    return z.object({
        params: z.strictObject({
            followingId: generalValidationFields.id(lang)
        })
    })
}
export const resendConfirmEmailSchema = (lang: LangEnum) => {
    return z.object({
        body: z.strictObject({
            email: generalValidationFields.email(lang),
        }),

    })
}
export const resetForgotPasswordSchema = (lang: LangEnum) => {
    return z.object({
        body: z.strictObject({
            email: generalValidationFields.email(lang),
            otp: generalValidationFields.otp(lang),
            password: generalValidationFields.password(lang),
            confirmpassword: generalValidationFields.password(lang),
        }).refine((value) => value.password === value.confirmpassword, {
            error: lang === LangEnum.EN ? "Passwords don't match" : "كلمتا المرور غير متطابقتين"
            ,
            path: ["confirmpassword"],
        })

    })
}


export const sendFriendRequest = (lang: LangEnum) => {
    return z.object({
        body: z.strictObject({
            receiverId:generalValidationFields.id(lang),
            note:z.string().optional()
        })
    })
}
export const acceptFriendRequest = (lang: LangEnum) => {
    return z.object({
        params: z.strictObject({
            friendRequestId:generalValidationFields.id(lang),
            
        })
    })
}
