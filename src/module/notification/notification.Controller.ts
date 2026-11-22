import { NextFunction, Request, Response, Router } from "express";
import { authentication, responseFormatter, validation } from "../../middleware";
import * as validator from "./notification.validation"
import { notificationService } from "./notification.Service";

const router = Router({ caseSensitive: true, strict: true });



router.post("/",
    authentication(),
    validation(validator.createNotification),
    responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
        const data = await notificationService.createNotification(req.validate.body,req.user)
        return {data}
    })
)
router.post("/:notificationId",
    authentication(),
    responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
        const data = await notificationService.markAsRead(req.params.notificationId as string,req.user)
        console.log(req.body);
        
        return {data}
    })
)



export default router