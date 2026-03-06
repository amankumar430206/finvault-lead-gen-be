import crypt from "crypto";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const accessKey = process.env.BUCKET_ACCESS_KEY;
const secretAccessKey = process.env.BUCKET_SECRET_KEY;
const bucketName = process.env.BUCKET_NAME;
const bucketRegion = process.env.BUCKET_REGION;

const generateFileName = (bytes = 32) =>
  crypt.randomBytes(bytes).toString("hex");

const s3 = new S3Client({
  credentials: {
    accessKeyId: accessKey,
    secretAccessKey: secretAccessKey,
  },
  region: bucketRegion,
});

const getSignedObjectUrl = async (image = "") => {
  if (!image) return image;

  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: image,
    ResponseContentDisposition: "attachment", // 👈 forces download
  });
  const url = await getSignedUrl(s3, command);
  return url;
};

const uploadDocument = async (file) => {
  if (!file) return null;

  //parse image and upload to s3
  const _params = {
    Bucket: bucketName,
    Body: file.buffer,
    Key: generateFileName(),
    ContentType: file.mimetype,
  };

  const fileMeta = {
    filename: _params.Key,
    originalname: file.originalname,
    mimetype: file.mimetype,
    fieldname: file.fieldname,
  };

  // save image to s3
  const command = new PutObjectCommand(_params);

  const uploaded = await s3.send(command);

  return {
    uploaded,
    filename: _params.Key,
    fileMeta,
  };
};

export {
  s3,
  PutObjectCommand,
  bucketName,
  generateFileName,
  getSignedObjectUrl,
  uploadDocument,
};
