import * as z from "zod"
import { LangEnum } from "../../common/enum"
import { generalValidationFields } from "../../common/utils/validation.js"
import { NotificationTargetEnum, NotificationTypeEnum } from "../../common/enum/notificationTargetEnum"


export const createNotification = (lang: LangEnum) => {
    return z.object({
        body: z.strictObject({
            recipient_id: generalValidationFields.id(lang),
            target_id: generalValidationFields.id(lang),
            type: z.enum(NotificationTypeEnum),
            target_model: z.enum(NotificationTargetEnum)

        }),
    })
}


