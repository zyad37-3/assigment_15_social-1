import { App, cert, initializeApp } from "firebase-admin"
import { resolve } from "node:path"
import { readFileSync } from "node:fs"
import { getMessaging } from "firebase-admin/messaging"
import { cashService, CashService } from './cache.service';
import mongoose from "mongoose";

type UserIdType = mongoose.Types.ObjectId | string
export class RealTimeService {
    private cashService: CashService
    constructor() {
        this.cashService = cashService

    }
    key({ userId }: { userId: UserIdType }) {
        return `user:Socket:${userId.toString()}`
    }
    async addSocket({ userId, Socket }: { userId: UserIdType, Socket: string }) {
        return await this.cashService.sAdd({ key: this.key({ userId }), value: Socket })
    }
    async removeSocket({ userId, Socket }: { userId: UserIdType, Socket: string }) {
        return await this.cashService.sRem({ key: this.key({ userId }), value: Socket })
    }
    async getSockets({ userId }: { userId: UserIdType }) {
        return await this.cashService.sMembers({ key: this.key({ userId }) })
    }
    async hasSockets({ userId }: { userId: UserIdType }) {
        return await this.cashService.sCard({ key: this.key({ userId }) })
    }
    async removeSocketUser({ userId }: { userId: UserIdType }) {
        return await this.cashService.del({ key: this.key({ userId }) })
    }


}
export const realTimeService = new RealTimeService()
