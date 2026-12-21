import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { Attachment, StorageDriver } from "./types";

const LOCAL_UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
]);

export function getStorageDriver(): StorageDriver {
  return process.env.STORAGE_DRIVER?.trim().toLowerCase() === "s3"
    ? "s3"
    : "local";
}

function getS3Config() {
  const bucket = process.env.S3_BUCKET?.trim();
  const region = process.env.S3_REGION?.trim() || "us-east-1";
  const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim();
  const endpoint = process.env.S3_ENDPOINT?.trim() || undefined;
  const forcePathStyle = process.env.S3_FORCE_PATH_STYLE === "true";

  if (!bucket || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "S3 storage is selected, but S3_BUCKET, S3_ACCESS_KEY_ID, or S3_SECRET_ACCESS_KEY is missing."
    );
  }

  return {
    bucket,
    client: new S3Client({
      region,
      endpoint,
      forcePathStyle,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    }),
  };
}

function sanitizeFilename(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "_");
  return base.slice(0, 120) || "file";
}

function resolveSafeLocalPath(key: string): string {
  const normalized = path.normalize(key).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.resolve(LOCAL_UPLOAD_ROOT, normalized);
  if (!fullPath.startsWith(path.resolve(LOCAL_UPLOAD_ROOT) + path.sep)) {
    throw new Error("Invalid file path");
  }
  return fullPath;
}

export async function uploadFile(params: {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  folder?: string;
}): Promise<Attachment> {
  const driver = getStorageDriver();
  const folder = params.folder || "enquiries";
  const now = new Date();
  const monthPrefix = `${now.getUTCFullYear()}-${String(
    now.getUTCMonth() + 1
  ).padStart(2, "0")}`;
  const uniqueId = crypto.randomBytes(8).toString("hex");
  const safeName = sanitizeFilename(params.originalName);
  const key = `${folder}/${monthPrefix}/${uniqueId}-${safeName}`;

  if (driver === "s3") {
    const { bucket, client } = getS3Config();
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: params.buffer,
        ContentType: params.mimeType,
      })
    );
  } else {
    const targetPath = resolveSafeLocalPath(key);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, params.buffer);
  }

  return {
    key,
    originalName: params.originalName,
    mimeType: params.mimeType,
    size: params.buffer.length,
    storage: driver,
    url: `/api/uploads/${key}`,
  };
}

export async function getStoredFile(
  key: string
): Promise<
  | { kind: "redirect"; url: string }
  | { kind: "buffer"; buffer: Buffer; filename: string }
  | null
> {
  const driver = getStorageDriver();

  if (driver === "s3") {
    const { bucket, client } = getS3Config();
    const signedUrl = await getSignedUrl(
      client,
      new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
      { expiresIn: 300 }
    );
    return { kind: "redirect", url: signedUrl };
  }

  try {
    const targetPath = resolveSafeLocalPath(key);
    const buffer = await fs.readFile(targetPath);
    return {
      kind: "buffer",
      buffer,
      filename: path.basename(targetPath),
    };
  } catch {
    return null;
  }
}

export async function deleteStoredFile(
  key: string,
  storage?: StorageDriver
): Promise<void> {
  const driver = storage ?? getStorageDriver();
  try {
    if (driver === "s3") {
      const { bucket, client } = getS3Config();
      await client.send(
        new DeleteObjectCommand({
          Bucket: bucket,
          Key: key,
        })
      );
    } else {
      const targetPath = resolveSafeLocalPath(key);
      await fs.unlink(targetPath);
    }
  } catch {
    // Ignore missing file on cleanup
  }
}
