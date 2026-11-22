"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloudService = exports.CloudService = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const config_1 = require("../../config");
const node_crypto_1 = require("node:crypto");
const expiation_1 = require("../expiation");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
class CloudService {
    cloudClint;
    constructor() {
        this.cloudClint = new client_s3_1.S3Client({
            region: config_1.AWS_REGION,
            credentials: {
                accessKeyId: config_1.AWS_ACCESS_KEY_ID,
                secretAccessKey: config_1.AWS_ACCESS_SECRET_KEY,
            },
        });
    }
    generateKey({ path = "general", file }) {
        return `${config_1.APPLICATION_NAME}/${path}/${(0, node_crypto_1.randomUUID)()}_${file.originalname}`;
    }
    async createPreSignedUploadAssetLink({ Bucket = config_1.AWS_BUCKET_NAME, path = "general", ContentType, Originalname, expiresIn = config_1.AWS_ACCESS_EXPIRES_IN }) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: this.generateKey({ path, file: { originalname: Originalname } }),
            ContentType
        });
        if (!command.input.Key) {
            throw new expiation_1.BadRequestException("fail to upload this asset");
        }
        const url = await (0, s3_request_presigner_1.getSignedUrl)(this.cloudClint, command, { expiresIn });
        return { url, Key: command.input.Key };
    }
    async createPreSignedFetchAssetLink({ Bucket = config_1.AWS_BUCKET_NAME, Key, expiresIn = config_1.AWS_ACCESS_EXPIRES_IN, download = 'false', filename }) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket,
            Key,
            ResponseContentDisposition: download == "true" ? `attachment; filename="${filename}"` : undefined
        });
        return await (0, s3_request_presigner_1.getSignedUrl)(this.cloudClint, command, { expiresIn });
    }
    async uploadAsset({ file, Bucket = config_1.AWS_BUCKET_NAME, ACL = client_s3_1.ObjectCannedACL.private, path = "general" }) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: this.generateKey({ path, file }),
            ACL,
            Body: file.buffer,
            ContentType: file.mimetype
        });
        if (!command.input.Key) {
            throw new expiation_1.BadRequestException("fail to upload this asset");
        }
        await this.cloudClint.send(command);
        return command.input.Key;
    }
    async uploadLargeAsset({ file, Bucket = config_1.AWS_BUCKET_NAME, ACL = client_s3_1.ObjectCannedACL.private, path = "general", partSize = 5 }) {
        const upload = new lib_storage_1.Upload({
            client: this.cloudClint,
            params: {
                Bucket,
                Key: this.generateKey({ path, file }),
                ACL,
                Body: file.buffer,
                ContentType: file.mimetype
            },
            partSize: partSize * 1024 * 1024
        });
        upload.on("httpUploadProgress", (process) => {
            console.log(`file upload is ${process.loaded / process.total * 100}%`);
        });
        return await upload.done();
    }
    async uploadAssets({ files, Bucket = config_1.AWS_BUCKET_NAME, ACL = client_s3_1.ObjectCannedACL.private, path = "general" }) {
        return await Promise.all(files.map(file => this.uploadAsset({ file, path, ACL, Bucket })));
    }
    async uploadLargeAssets({ files, Bucket = config_1.AWS_BUCKET_NAME, ACL = client_s3_1.ObjectCannedACL.private, path = "general", partSize = 5 }) {
        const result = await Promise.all(files.map(file => this.uploadLargeAsset({ file, path, ACL, Bucket, partSize })));
        return result.map(ele => ele.Key);
    }
    async getAsset({ Bucket = config_1.AWS_BUCKET_NAME, Key }) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket,
            Key
        });
        return await this.cloudClint.send(command);
    }
    async deleteAsset({ Bucket = config_1.AWS_BUCKET_NAME, Key }) {
        const command = new client_s3_1.DeleteObjectCommand({
            Bucket,
            Key
        });
        return await this.cloudClint.send(command);
    }
    async deleteAssets({ Bucket = config_1.AWS_BUCKET_NAME, Keys }) {
        const command = new client_s3_1.DeleteObjectsCommand({
            Bucket,
            Delete: {
                Objects: Keys?.map(Key => { return { Key: Key }; })
            }
        });
        return await this.cloudClint.send(command);
    }
    async listFolderDirs({ Bucket = config_1.AWS_BUCKET_NAME, Prefix }) {
        const command = new client_s3_1.ListObjectsV2Command({
            Bucket,
            Prefix: `${config_1.APPLICATION_NAME}/${Prefix}`
        });
        return await this.cloudClint.send(command);
    }
    async deleteFolderByPrefix({ Bucket = config_1.AWS_BUCKET_NAME, Prefix }) {
        const { Contents } = await this.listFolderDirs({ Bucket, Prefix });
        const Keys = Contents?.map((ele) => ele.Key) || [];
        return await this.deleteAssets({ Bucket, Keys });
    }
}
exports.CloudService = CloudService;
exports.cloudService = new CloudService();
