import { Server, Socket } from "socket.io";
import { TokenService, tokenService } from './../../common/services/token.service';
import { Server as httpServerType } from "node:http";
import { realTimeService, RealTimeService } from './../../common/services/realtime.service';
import { UnauthorizedException } from "../../common/expiation";
import { IAuthSocket } from "../../common/interface";
import { userGateway, UserGateway } from "../user";


export class RealTimeGateway {
    private io!: Server
    private tokenService: TokenService
    private realTimeService: RealTimeService
    private userGateway: UserGateway
    constructor() {
        this.tokenService = new TokenService()
        this.realTimeService = realTimeService
        this.userGateway = userGateway
    }
    authentication = async (socket: Socket, next: Function) => {
        try {
            const authorization = socket.handshake?.auth?.authorization ?? socket.handshake?.headers?.authorization
            console.log({ authorization });
            if (!authorization) {
                throw new UnauthorizedException()
            }
            socket.data = await this.tokenService.decodedToken({ authorization: authorization })
            console.log({ userId: socket.data.user._id, socket: socket.id });
            await this.realTimeService.addSocket({ userId: socket.data.user._id, Socket: socket.id })

            next()
        } catch (error) {
            next(error)
        }

    }
    disconnect = async (socket: IAuthSocket) => {
        await this.realTimeService.removeSocket({ userId: socket.data.user._id, Socket: socket.id })
        const connectedSocket = await this.realTimeService.getSockets({ userId: socket.data.user._id }) || []
        if (!connectedSocket.length) {

            this.io.emit('offline', () => {
                console.log("offline :: ", { userId: socket.data.user._id });

            })
        }

    }


    initializationIo(httpServer: httpServerType) {


        this.io = new Server(httpServer, { cors: { origin: "*" } })
        this.io.use(this.authentication)

        this.io.on("connection", async (socket: IAuthSocket) => {
            console.log(`connect ${socket.id}`);
            this.userGateway.registerEvents(socket, this.io)

            socket.on('disconnect', async () => { await this.disconnect(socket) })
        })

    }
}

export const realTimeGateway = new RealTimeGateway()