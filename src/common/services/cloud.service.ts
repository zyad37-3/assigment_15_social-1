import { CompleteMultipartUploadCommandOutput, DeleteObjectCommand, DeleteObjectCommandOutput, DeleteObjectsCommand, DeleteObjectsCommandOutput, GetObjectCommand, GetObjectCommandOutput, ListObjectsV2Command, ListObjectsV2CommandOutput, ObjectCannedACL, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { APPLICATION_NAME, AWS_ACCESS_EXPIRES_IN, AWS_ACCESS_KEY_ID, AWS_ACCESS_SECRET_KEY, AWS_BUCKET_NAME, AWS_REGION } from "../../config";
import { randomUUID } from "node:crypto";
import { BadRequestException } from "../expiation";
import { IFile } from "../types";
import { Progress, Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export class CloudService {
    private cloudClint: S3Client
    constructor() {
        this.cloudClint = new S3Client({
            region: AWS_REGION,
            credentials: {
                accessKeyId: AWS_ACCESS_KEY_ID,
                secretAccessKey: AWS_ACCESS_SECRET_KEY,
            },
        })
    }
    private generateKey({ path = "general", file }: { path: string, file: IFile }) {
        return `${APPLICATION_NAME}/${path}/${randomUUID()}_${file.originalname}`
    }
    async createPreSignedUploadAssetLink({
        Bucket = AWS_BUCKET_NAME,
        path = "general",
        ContentType,
        Originalname,
        expiresIn = AWS_ACCESS_EXPIRES_IN
    }: {
        Bucket?: string,
        path?: string,
        ContentType: string,
        Originalname: string,
        expiresIn?: number
    }): Promise<{ url: string, Key: string }> {
        //aws ده الى المسار الى بيتخزن فى <=key

        const command = new PutObjectCommand({
            Bucket,
            Key: this.generateKey({ path, file: { originalname: Originalname } as IFile }),
            ContentType

        })
        if (!command.input.Key) {
            throw new BadRequestException("fail to upload this asset")
        }
        const url = await getSignedUrl(this.cloudClint, command, { expiresIn })
        return { url, Key: command.input.Key }
    }
    async createPreSignedFetchAssetLink({
        Bucket = AWS_BUCKET_NAME,
        Key,
        expiresIn = AWS_ACCESS_EXPIRES_IN,
        download = 'false',
        filename
    }: {
        Bucket?: string,
        Key: string,
        expiresIn?: number,
        download?: 'true' | 'false',
        filename?: string|undefined
    }): Promise<string> {

        const command = new GetObjectCommand({
            Bucket,
            Key,
            ResponseContentDisposition:download=="true"? `attachment; filename="${filename}"`:undefined

        })
        return await getSignedUrl(this.cloudClint, command, { expiresIn })
    }

    async uploadAsset({
        file,
        Bucket = AWS_BUCKET_NAME,
        ACL = ObjectCannedACL.private,
        path = "general"
    }: {
        Bucket?: string,
        ACL?: ObjectCannedACL,
        file: IFile,
        path?: string
    }): Promise<string> {
        //aws ده الى المسار الى بيتخزن فى <=key

        const command = new PutObjectCommand({
            Bucket,
            Key: this.generateKey({ path, file }),
            ACL,
            Body: file.buffer,
            ContentType: file.mimetype

        })
        if (!command.input.Key) {
            throw new BadRequestException("fail to upload this asset")
        }
        await this.cloudClint.send(command)
        return command.input.Key
    }
    //عشان لما اجى استدعيها وبعد كدا {key} بترجع 
    //user.image =key as string
    //key غملتها فى خطوتين عشان هى بترجع حاجه 
    async uploadLargeAsset({
        file,
        Bucket = AWS_BUCKET_NAME,
        ACL = ObjectCannedACL.private,
        path = "general",
        partSize = 5
    }: {
        Bucket?: string,
        ACL?: ObjectCannedACL,
        file: IFile,
        path?: string,
        partSize?: number
    }): Promise<CompleteMultipartUploadCommandOutput> {
        //aws ده الى المسار الى بيتخزن فى <=key

        const upload = new Upload({
            client: this.cloudClint,
            params: {

                Bucket,
                Key: this.generateKey({ path, file }),
                ACL,
                Body: file.buffer,
                ContentType: file.mimetype
            },
            //جديده partSize ب1 مثلا لو اكبر من الخمسه بتملاا الى عندنها وتفتح  partSize اقل حاجه 5ميجا يعنى مينفعش احط 
            partSize: partSize * 1024 * 1024
        })
        upload.on("httpUploadProgress", (process: Progress) => {
            console.log(`file upload is ${(process.loaded as number) / (process.total as number) * 100}%`);

        })

        return await upload.done()
    }
    async uploadAssets({
        files,
        Bucket = AWS_BUCKET_NAME,
        ACL = ObjectCannedACL.private,
        path = "general"
    }: {
        Bucket?: string,
        ACL?: ObjectCannedACL,
        files: IFile[],
        path?: string
    }): Promise<string[]> {
        return await Promise.all(files.map(file => this.uploadAsset({ file, path, ACL, Bucket })))
    }
    async uploadLargeAssets({
        files,
        Bucket = AWS_BUCKET_NAME,
        ACL = ObjectCannedACL.private,
        path = "general",
        partSize = 5
    }: {
        Bucket?: string,
        ACL?: ObjectCannedACL,
        files: IFile[],
        path?: string,
        partSize?: number
    }): Promise<string[]> {
        const result = await Promise.all(files.map(file => this.uploadLargeAsset({ file, path, ACL, Bucket, partSize })))
        return result.map(ele => ele.Key) as string[]
    }
    async getAsset({
        Bucket = AWS_BUCKET_NAME,
        //Key ال ك كابيتال خلى بالك
        Key
    }: {
        Bucket?: string,
        Key?: string
    }): Promise<GetObjectCommandOutput> {
        //aws ده الى المسار الى بيتخزن فى <=key

        const command = new GetObjectCommand({
            Bucket,
            Key

        })
        return await this.cloudClint.send(command)
    }
    async deleteAsset({
        Bucket = AWS_BUCKET_NAME,
        Key
    }: {
        Bucket?: string,
        Key?: string
    }): Promise<DeleteObjectCommandOutput> {
        //aws ده الى المسار الى بيتخزن فى <=key

        const command = new DeleteObjectCommand({
            Bucket,
            Key

        })
        return await this.cloudClint.send(command)
    }
    async deleteAssets({
        Bucket = AWS_BUCKET_NAME,
        Keys
    }: {
        Bucket?: string,
        Keys?: string[]
    }): Promise<DeleteObjectsCommandOutput> {
        //aws ده الى المسار الى بيتخزن فى <=key

        const command = new DeleteObjectsCommand({
            Bucket,
            Delete: {
                Objects: Keys?.map(Key => { return { Key: Key } })
            }

        })
        return await this.cloudClint.send(command)
    }
    //pathUser<==prefix الخاصه بال   file بيجيب كل  
    async listFolderDirs({
        Bucket = AWS_BUCKET_NAME,
        Prefix
    }: {
        Bucket?: string,
        Prefix: string
    }): Promise<ListObjectsV2CommandOutput> {
        //aws ده الى المسار الى بيتخزن فى <=key

        const command = new ListObjectsV2Command({
            Bucket,
            Prefix: `${APPLICATION_NAME}/${Prefix}`
        })
        return await this.cloudClint.send(command)
    }

    async deleteFolderByPrefix({
        Bucket = AWS_BUCKET_NAME,
        Prefix
    }: {
        Bucket?: string,
        Prefix: string
    }): Promise<DeleteObjectCommandOutput> {
        //aws ده الى المسار الى بيتخزن فى <=key
        const { Contents } = await this.listFolderDirs({ Bucket, Prefix })
        const Keys = Contents?.map((ele) => ele.Key as string) || []
        return await this.deleteAssets({ Bucket, Keys })
    }


}
export const cloudService = new CloudService()