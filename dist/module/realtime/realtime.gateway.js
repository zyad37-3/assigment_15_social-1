"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.realTimeGateway = exports.RealTimeGateway = void 0;
const socket_io_1 = require("socket.io");
const token_service_1 = require("./../../common/services/token.service");
const realtime_service_1 = require("./../../common/services/realtime.service");
const expiation_1 = require("../../common/expiation");
const user_1 = require("../user");
class RealTimeGateway {
    io;
    tokenService;
    realTimeService;
    userGateway;
    constructor() {
        this.tokenService = new token_service_1.TokenService();
        this.realTimeService = realtime_service_1.realTimeService;
        this.userGateway = user_1.userGateway;
    }
    authentication = async (socket, next) => {
        try {
            const authorization = socket.handshake?.auth?.authorization ?? socket.handshake?.headers?.authorization;
            console.log({ authorization });
            if (!authorization) {
                throw new expiation_1.UnauthorizedException();
            }
            socket.data = await this.tokenService.decodedToken({ authorization: authorization });
            console.log({ userId: socket.data.user._id, socket: socket.id });
            await this.realTimeService.addSocket({ userId: socket.data.user._id, Socket: socket.id });
            next();
        }
        catch (error) {
            next(error);
        }
    };
    disconnect = async (socket) => {
        await this.realTimeService.removeSocket({ userId: socket.data.user._id, Socket: socket.id });
        const connectedSocket = await this.realTimeService.getSockets({ userId: socket.data.user._id }) || [];
        if (!connectedSocket.length) {
            this.io.emit('offline', () => {
                console.log("offline :: ", { userId: socket.data.user._id });
            });
        }
    };
    initializationIo(httpServer) {
        this.io = new socket_io_1.Server(httpServer, { cors: { origin: "*" } });
        this.io.use(this.authentication);
        this.io.on("connection", async (socket) => {
            console.log(`connect ${socket.id}`);
            this.userGateway.registerEvents(socket, this.io);
            socket.on('disconnect', async () => { await this.disconnect(socket); });
        });
    }
}
exports.RealTimeGateway = RealTimeGateway;
exports.realTimeGateway = new RealTimeGateway();
