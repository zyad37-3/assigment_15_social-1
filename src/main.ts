//هذه طريقه ثانيه ==>req:Request وهكذا
// import express, {type Request,Response,NextFunction} from "express" 
import express from "express"
import { authenticationController, commentController, notificationController, postController, userController } from "./module"
import { authentication, globalErrorHandling } from "./middleware"
import cors from "cors";
import { PORT } from "./config"
import { bootstrapDB } from "./db/connection"
import { cloudService, notificationService, tokenService } from "./common/services"
//promise to promise اى حاجه بتحولها من 
import { promisify } from "node:util"

import { pipeline } from "node:stream"
import { createHandler } from "graphql-http/lib/use/express";
import { schema } from "./module/graphql";

import { Server, Socket } from "socket.io"

const s3ResponsePipe = promisify(pipeline)
const app = express()
bootstrapDB(app, PORT)
app.use(cors(), express.json())
app.use("/assets", express.static("./assets"))

app.all("/graphql", authentication(), createHandler({ schema: schema, context: (req) => ({ req }) }))

app.get("/uploads/pre_signed/*path", async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const Key = (req.params.path as string[]).join("/")
  const { download = 'false', filename = (req.params.path as string[]).pop() } = req.query as { download?: 'true' | 'false', filename?: string }
  const url = await cloudService.createPreSignedFetchAssetLink({ Key, download, filename })
  return res.status(200).json({ message: "hello world", data: url })
})
app.get("/uploads/*path", async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const Key = (req.params.path as string[]).join("/")
  const { download = 'false', filename = (req.params.path as string[]).pop() } = req.query as { download?: 'true' | 'false', filename?: string }
  const { Body } = await cloudService.getAsset({ Key })
  res.set("Cross-Origin-Resource-Policy", "cross-origin");
  if (download == "true") {
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)//only apply is for download
  }
  /*
  await s3ResponsePipe(readableStream,writableStream);
  */
  return await s3ResponsePipe(Body as NodeJS.ReadableStream, res)
})
app.all("/", async (req: express.Request, res: express.Response, next: express.NextFunction): Promise<express.Response> => {
  return res.status(200).json({ message: "hello world" })
})
app.post("/send-notification", async (req: express.Request, res: express.Response, next: express.NextFunction): Promise<express.Response> => {
  const token = req.body.token
  await notificationService.sendNotification({
    token,
    notification: {
      title: "test80000",
      body: "lorem8000",

    }
  })
  console.log({ token });

  return res.status(200).json({ message: "Done" })
})

app.use("/auth", authenticationController)
app.use("/user", userController)
app.use("/post", postController)
app.use("/comment", commentController)
app.use("/notification", notificationController)
app.use(globalErrorHandling)
