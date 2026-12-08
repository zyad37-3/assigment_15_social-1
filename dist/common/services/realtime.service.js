"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.realTimeService = exports.RealTimeService = void 0;
const cache_service_1 = require("./cache.service");
class RealTimeService {
    cashService;
    constructor() {
        this.cashService = cache_service_1.cashService;
    }
    key({ userId }) {
        return `user:Socket:${userId.toString()}`;
    }
    async addSocket({ userId, Socket }) {
        return await this.cashService.sAdd({ key: this.key({ userId }), value: Socket });
    }
    async removeSocket({ userId, Socket }) {
        return await this.cashService.sRem({ key: this.key({ userId }), value: Socket });
    }
    async getSockets({ userId }) {
        return await this.cashService.sMembers({ key: this.key({ userId }) });
    }
    async hasSockets({ userId }) {
        return await this.cashService.sCard({ key: this.key({ userId }) });
    }
    async removeSocketUser({ userId }) {
        return await this.cashService.del({ key: this.key({ userId }) });
    }
}
exports.RealTimeService = RealTimeService;
exports.realTimeService = new RealTimeService();
