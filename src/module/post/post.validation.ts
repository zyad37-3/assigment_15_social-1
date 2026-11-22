import * as z from "zod"
import { LangEnum, PrivacyEnum } from "../../common/enum"
import { generalValidationFields } from "../../common/utils/validation.js"


export const createPost = (lang: LangEnum) => {
    return z.object({
        body: z.strictObject({
            content: z.string().trim().min(2).max(50000).optional(),
            mentions: z.array(generalValidationFields.id(lang)).min(1).max(5).optional(),
            allowShare: z.coerce.boolean().default(true),
            privacy: z.coerce.number().default(PrivacyEnum.PUBLIC)
        }),
        files: z.array(
            generalValidationFields.file(lang)).max(5).optional()
    }).superRefine((data, ctx) => {


        if (!data.body.content && !data.files?.length) {
            ctx.addIssue({
                code: 'custom',
                path: ['body', 'content'],
                message: 'missing message content'
            })
        }
        if (data.body.mentions?.length) {
            data.body.mentions = [...new Set(data.body.mentions)]
        }
        if (!Object.values(PrivacyEnum).includes(data.body.privacy) ) {
            ctx.addIssue({
                code:'custom',
                path:["privacy"],
                message:"invalid privacy"
            })
        }
    })
}
export const updatePost = (lang: LangEnum) => {
    return z.object({
        body: z.strictObject({
            content: z.string().trim().min(2).max(50000).optional(),


        }),
        files: z.array(
            generalValidationFields.file(lang)).max(5).optional()
    })
}



