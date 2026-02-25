import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';

interface File {
  originalname: string;
  buffer: Buffer;
  path?: string;
  filename?: string;
}

interface S3UploadResult {
  originalName: string;
  key: string;
  url: string;
}

export interface LocalUploadResult {
  originalName: string;
  path: string;
  url: string;
}

export const s3Uploadv3 = async (files: File[]): Promise<S3UploadResult[]> => {
  const s3client = new S3Client({ region: process.env.AWS_REGION });

  const uploadPromises = files.map(async (file) => {
    const key = `uploads/${uuidv4()}-${file.originalname}`;
    const params = {
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
      Body: file.buffer,
    };

    await s3client.send(new PutObjectCommand(params));

    return {
      originalName: file.originalname,
      key: key,
      url: `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
    };
  });

  return await Promise.all(uploadPromises);
};

export const localUpload = async (files: File[]): Promise<LocalUploadResult[]> => {
  console.log('files received in local upload', files);
  return files.map((file) => ({
    originalName: file.originalname,
    path: file.path!,
    url: `/uploads/${file.filename}`,
  }));
};
