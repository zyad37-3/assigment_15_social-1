import * as z from "zod"
import { LangEnum, PrivacyEnum, ReactionEnum } from "../../common/enum"
import { generalValidationFields } from "../../common/utils/validation.js"


export const react = (lang: LangEnum) => {
    return z.object({
        params: z.strictObject({
            postId: generalValidationFields.id(lang)
        }),
        body: z.strictObject({
            reaction: z.enum(ReactionEnum).default(ReactionEnum.LIKE)
        }),
        files: z.array(
            generalValidationFields.file(lang)).max(5).optional()
    })
}
export const reactGQL = (lang: LangEnum) => {
    return z.strictObject({
        postId: generalValidationFields.id(lang),
        reaction: z.enum(ReactionEnum).default(ReactionEnum.LIKE),

    })
}
export const getPost = (lang: LangEnum) => {
    return z.strictObject({
        postId: generalValidationFields.id(lang)
    })
}
export const list = (lang: LangEnum) => {
    return z.object({
        query: z.strictObject({
            page: z.coerce.number().min(1),
            limit: z.coerce.number().min(1),
            search: z.string().optional(),
        }),
        files: z.array(
            generalValidationFields.file(lang)).max(5).optional()
    })
}
export const createPost = (lang: LangEnum) => {
    return z.object({
        body: z.strictObject({
            content: z.string().trim().min(2).max(50000).optional(),
            mentions: z.array(generalValidationFields.id(lang)).min(1).max(5).optional(),
            allowShare: z.stringbool({ truthy: ['true'], falsy: ['false'] }).default(true),
            // pipe =>Validation تاني علشان يكمل عليها  Schema إلى Schema بتسمح إنك تمرر نتيجة
            //union=>[] معناها إن القيمة ممكن تكون واحدة من عدة اختيارات.
            //literal=>بتحدد قيمة ثابتة ومحددة مسموح بيها.
            privacy: z.coerce.number().pipe(z.union([
                z.literal(PrivacyEnum.FRIENDS),
                z.literal(PrivacyEnum.ONLY_MY),
                z.literal(PrivacyEnum.PUBLIC),
            ])).default(PrivacyEnum.PUBLIC)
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
        // if (!Object.values(PrivacyEnum).includes(data.body.privacy)) {
        //     ctx.addIssue({
        //         code: 'custom',
        //         path: ["privacy"],
        //         message: "invalid privacy"
        //     })
        // }
    })
}
export const updatePost = (lang: LangEnum) => {
    return z.object({
        params: z.strictObject({
            postId: generalValidationFields.id(lang)
        }),
        body: z.strictObject({
            content: z.string().trim().min(2).max(50000).optional(),
            removeAttachment: z.array(z.string()).min(1).optional(),
            mentions: z.array(generalValidationFields.id(lang)).min(1).max(5).optional(),
            removeMentions: z.array(generalValidationFields.id(lang)).min(1).optional(),
            allowShare: z.stringbool({ truthy: ['true'], falsy: ['false'] }).optional(),
            // pipe =>Validation تاني علشان يكمل عليها  Schema إلى Schema بتسمح إنك تمرر نتيجة
            //union=>[] معناها إن القيمة ممكن تكون واحدة من عدة اختيارات.
            //literal=>بتحدد قيمة ثابتة ومحددة مسموح بيها.
            privacy: z.coerce.number().pipe(z.union([
                z.literal(PrivacyEnum.FRIENDS),
                z.literal(PrivacyEnum.ONLY_MY),
                z.literal(PrivacyEnum.PUBLIC),
            ])).default(PrivacyEnum.PUBLIC)
        }),
        files: z.array(
            generalValidationFields.file(lang)).max(5).optional()
    }).superRefine((data, ctx) => {

        if (data.body.mentions?.length) {
            data.body.mentions = [...new Set(data.body.mentions)]
        }
        if (data.body.removeMentions?.length) {
            data.body.removeMentions = [...new Set(data.body.removeMentions)]
        }
        if (data.body.removeAttachment?.length) {
            data.body.removeAttachment = [...new Set(data.body.removeAttachment)]
        }
    })
}
// export const updatePost = (lang: LangEnum) => {
//     return z.object({
//         body: z.strictObject({
//             content: z.string().trim().min(2).max(50000).optional(),


//         }),
//         files: z.array(
//             generalValidationFields.file(lang)).max(5).optional()
//     })
// }



