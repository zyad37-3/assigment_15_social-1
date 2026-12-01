"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const module_1 = require("./module");
const middleware_1 = require("./middleware");
const cors_1 = __importDefault(require("cors"));
const config_1 = require("./config");
const connection_1 = require("./db/connection");
const services_1 = require("./common/services");
const node_util_1 = require("node:util");
const node_stream_1 = require("node:stream");
const graphql_1 = require("graphql");
const express_2 = require("graphql-http/lib/use/express");
const enum_1 = require("./common/enum");
const s3ResponsePipe = (0, node_util_1.promisify)(node_stream_1.pipeline);
const app = (0, express_1.default)();
(0, connection_1.bootstrapDB)(app, config_1.PORT);
app.use((0, cors_1.default)(), express_1.default.json());
app.use("/assets", express_1.default.static("./assets"));
const schema = new graphql_1.GraphQLSchema({
    query: new graphql_1.GraphQLObjectType({
        name: 'Root_Schema',
        description: 'type optional',
        fields: {
            sayHello: ({
                type: graphql_1.GraphQLString,
                description: 'say hello is your name and return',
                resolve: () => {
                    return 'hello';
                }
            }),
            welcome: ({
                type: graphql_1.GraphQLBoolean,
                args: {
                    gender: {
                        type: new graphql_1.GraphQLEnumType({
                            name: 'gender_enum',
                            values: {
                                MALE: { value: enum_1.genderEnum.MALE },
                                FEMALE: { value: enum_1.genderEnum.FEMALE },
                            },
                        }),
                        defaultValue: false
                    }
                },
                resolve: async (parent, args) => {
                    console.log(args);
                    return true;
                }
            }),
        }
    })
});
app.all("/graphql", (0, express_2.createHandler)({ schema }));
app.get("/uploads/pre_signed/*path", async (req, res, next) => {
    const Key = req.params.path.join("/");
    const { download = 'false', filename = req.params.path.pop() } = req.query;
    const url = await services_1.cloudService.createPreSignedFetchAssetLink({ Key, download, filename });
    return res.status(200).json({ message: "hello world", data: url });
});
app.get("/uploads/*path", async (req, res, next) => {
    const Key = req.params.path.join("/");
    const { download = 'false', filename = req.params.path.pop() } = req.query;
    const { Body } = await services_1.cloudService.getAsset({ Key });
    res.set("Cross-Origin-Resource-Policy", "cross-origin");
    if (download == "true") {
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    }
    return await s3ResponsePipe(Body, res);
});
app.all("/", async (req, res, next) => {
    return res.status(200).json({ message: "hello world" });
});
app.post("/send-notification", async (req, res, next) => {
    const token = req.body.token;
    await services_1.notificationService.sendNotification({
        token,
        notification: {
            title: "test80000",
            body: "lorem8000",
        }
    });
    console.log({ token });
    return res.status(200).json({ message: "Done" });
});
app.use("/auth", module_1.authenticationController);
app.use("/user", module_1.userController);
app.use("/post", module_1.postController);
app.use("/comment", module_1.commentController);
app.use("/notification", module_1.notificationController);
app.use(middleware_1.globalErrorHandling);
