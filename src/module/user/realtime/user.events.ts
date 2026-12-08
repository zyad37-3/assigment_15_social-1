
import { Server } from 'socket.io';
import { IAuthSocket } from '../../../common/interface';

export class UserEvent {
    constructor() {

    }
    profile = async (data: any, socket: IAuthSocket, io: Server, ) => {

        console.log(socket.data.user);
        // ack("Done ✔")

        // io.emit('hello', "welcome from back iam BE")
    }

}


export const userEvent = new UserEvent()