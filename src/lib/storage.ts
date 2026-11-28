import "server-only";
import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

const bucket = process.env.S3_BUCKET || "roadmap";

/**
 * Branch-aware Neon Object Storage client backed by the S3-compatible endpoint
 * and credentials injected into AWS_ENDPOINT_URL_S3 / AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY.
 */
export const storage = new Files({
  adapter: neon({
    bucket,
    endpoint: process.env.AWS_ENDPOINT_URL_S3,
    region: process.env.AWS_REGION,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  }),
});

export function userBackupPrefix(userId: string): string {
  return `users/${userId}/backups/`;
}
