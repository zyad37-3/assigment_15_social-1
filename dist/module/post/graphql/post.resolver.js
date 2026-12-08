"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postResolver = exports.PostResolver = void 0;
class PostResolver {
    constructor() { }
    getPost = async (parent, args, ctx) => {
        return { content: "lorem 50000" };
    };
}
exports.PostResolver = PostResolver;
exports.postResolver = new PostResolver();
