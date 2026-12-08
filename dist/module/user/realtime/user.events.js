"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userEvent = exports.UserEvent = void 0;
class UserEvent {
    constructor() {
    }
    profile = async (data, socket, io) => {
        console.log(socket.data.user);
    };
}
exports.UserEvent = UserEvent;
exports.userEvent = new UserEvent();
