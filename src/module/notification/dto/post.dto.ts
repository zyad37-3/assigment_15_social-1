import {z} from "zod";
import { createNotification } from "../notification.validation";
export type NotificationDto = z.infer<ReturnType<typeof createNotification>>["body"]     
     