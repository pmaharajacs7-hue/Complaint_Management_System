import "server-only";
import { randomUUID } from "crypto";
import { db, BUCKET } from "./db";

const MAX_BYTES = 4 * 1024 * 1024;

type Detected = { ext: "jpg" | "png" | "webp"; mime: string };

/** Detect the real image type from the file's first bytes (not from the file name). */
function detect(buf: Buffer): Detected | null {
  if (buf.length > 12) {
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
    if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
      return { ext: "png", mime: "image/png" };
    if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP")
      return { ext: "webp", mime: "image/webp" };
  }
  return null;
}

export class UploadError extends Error {}

/** Returns the stored path, or null when no file was chosen. Throws UploadError (Tamil message) on bad files. */
export async function saveImage(file: FormDataEntryValue | null, folder: string): Promise<string | null> {
  if (!file || typeof file === "string" || file.size === 0) return null;
  if (file.size > MAX_BYTES) throw new UploadError("படம் மிகப் பெரியதாக உள்ளது (அதிகபட்சம் 4 MB).");

  const buf = Buffer.from(await file.arrayBuffer());
  const kind = detect(buf);
  if (!kind) throw new UploadError("JPG, PNG அல்லது WEBP படம் மட்டுமே அனுமதிக்கப்படும்.");

  const path = `${folder}/${randomUUID()}.${kind.ext}`;
  const { error } = await db().storage.from(BUCKET).upload(path, buf, { contentType: kind.mime });
  if (error) throw new UploadError("படத்தை பதிவேற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.");
  return path;
}

/** Short-lived (1 hour) private links so images are never publicly reachable. */
export async function signedUrls(paths: (string | null | undefined)[]): Promise<Record<string, string>> {
  const unique = [...new Set(paths.filter((p): p is string => !!p))];
  if (unique.length === 0) return {};
  const { data } = await db().storage.from(BUCKET).createSignedUrls(unique, 3600);
  const out: Record<string, string> = {};
  for (const item of data ?? []) {
    if (item.path && item.signedUrl) out[item.path] = item.signedUrl;
  }
  return out;
}
