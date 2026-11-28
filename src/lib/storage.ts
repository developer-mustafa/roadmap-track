import "server-only";
import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

const bucket = process.env.S3_BUCKET || "roadmap";

let cachedStorage: Files | null = null;

/**
 * Lazily constructs the branch-aware Neon Object Storage client so Next.js
 * build-time page data collection succeeds in CI without live S3 credentials.
 */
export function getStorage(): Files {
  if (!cachedStorage) {
    cachedStorage = new Files({
      adapter: neon({
        bucket,
        endpoint: process.env.AWS_ENDPOINT_URL_S3,
        region: process.env.AWS_REGION,
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      }),
    });
  }
  return cachedStorage;
}

/**
 * Lazy proxy preserving the `Files` API while deferring adapter validation until runtime use.
 */
export const storage: Files = new Proxy({} as Files, {
  get(_target, prop) {
    const client = getStorage();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export function userBackupPrefix(userId: string): string {
  return `users/${userId}/backups/`;
}
