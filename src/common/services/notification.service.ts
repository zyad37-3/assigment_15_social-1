import { App, cert, initializeApp } from "firebase-admin"
import { resolve } from "node:path"
import { readFileSync } from "node:fs"
import { getMessaging } from "firebase-admin/messaging"
import { cashService, CashService } from './cache.service';
import mongoose from "mongoose";

type UserIdType = mongoose.Types.ObjectId | string
export class NotificationService {
    private client: App
    private cashService: CashService
    constructor() {
        this.cashService = cashService
        this.client = initializeApp({
            credential: cert(JSON.parse(readFileSync(resolve("./src/config/socialapp-9cf31-firebase-adminsdk-fbsvc-644acc34f0.json")) as unknown as string))
        })
    }
    key({ userId }: { userId: UserIdType }) {
        return `user:FCM:${userId.toString()}`
    }
    async addFCM({ userId, FCM }: { userId: UserIdType, FCM: string }) {
        return await this.cashService.sAdd({ key: this.key({ userId }), value: FCM })
    }
    async removeFCM({ userId, FCM }: { userId: UserIdType, FCM: string }) {
        return await this.cashService.sRem({ key: this.key({ userId }), value: FCM })
    }
    async getFCMs({ userId }: { userId: UserIdType }) {
        return await this.cashService.sMembers({ key: this.key({ userId }) })
    }
    async hasFCMs({ userId }: { userId: UserIdType }) {
        return await this.cashService.sCard({ key: this.key({ userId }) })
    }
    async removeFCMUser({ userId }: { userId: UserIdType }) {
        return await this.cashService.del({ key: this.key({ userId }) })
    }


    async sendNotification({
        token,
        notification
    }: {
        token: string,
        notification: { title: string, body: string, imageUrl?: string }
    }) {
        return await getMessaging(this.client).send({
            token,
            notification
        })
    }
    async sendNotifications({
        tokens,
        notification
    }: {
        tokens: string[],
        notification: { title: string, body: string, imageUrl?: string }
    }) {
        return await Promise.allSettled(tokens.map(token=>this.sendNotification({token,notification})))
    }
}
export const notificationService = new NotificationService()
