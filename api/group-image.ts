import { createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

const firebaseKey = "AIzaSyDwhNXDz5KRoUDyD2tFq54Dt3xQOmauS2U";
const maxBytes = 2 * 1024 * 1024;
type Field = { stringValue?: string; arrayValue?: { values?: Field[] } };

export default async function groupImage(
  req: IncomingMessage,
  res: ServerResponse,
) {
  function reply(status: number, body: object) {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(body));
  }
  const id =
    new URL(req.url || "/", "http://localhost").searchParams.get("group") || "";
  const personal =
    !id &&
    new URL(req.url || "/", "http://localhost").searchParams.get("profile") ===
      "self";
  const removing = personal && req.method === "DELETE";
  if (!removing && req.method !== "POST")
    return reply(405, { error: "POST required." });
  if (!personal && !/^[a-zA-Z0-9_-]{1,128}$/.test(id))
    return reply(400, { error: "Invalid group." });
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer "))
    return reply(401, { error: "Sign in first." });
  if (!removing && req.headers["content-type"] !== "image/jpeg")
    return reply(415, { error: "Expected JPEG." });
  const {
    CLOUDINARY_API_KEY: key,
    CLOUDINARY_API_SECRET: secret,
    CLOUDINARY_CLOUD_NAME: cloud,
  } = process.env;
  if (!key || !secret || !cloud)
    return reply(503, {
      error: "Cloudinary is not configured on this server.",
    });
  try {
    const account = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
        firebaseKey,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: authorization.slice(7) }),
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!account.ok) return reply(401, { error: "Please sign in again." });
    const uid = ((await account.json()) as { users?: { localId: string }[] })
      .users?.[0]?.localId;
    if (!uid) return reply(401, { error: "Invalid session." });
    const publicId = personal
      ? "snehachat/profiles/" + uid
      : "snehachat/groups/" + id;
    if (removing) {
      const timestamp = String(Math.floor(Date.now() / 1000));
      const signature = createHash("sha256")
        .update(
          "invalidate=true&public_id=" +
            publicId +
            "&timestamp=" +
            timestamp +
            secret,
        )
        .digest("hex");
      const result = await fetch(
        "https://api.cloudinary.com/v1_1/" + cloud + "/image/destroy",
        {
          method: "POST",
          body: new URLSearchParams({
            invalidate: "true",
            public_id: publicId,
            timestamp,
            signature,
            api_key: key,
          }),
          signal: AbortSignal.timeout(15000),
        },
      );
      if (
        !result.ok ||
        !["ok", "not found"].includes(
          ((await result.json()) as { result: string }).result,
        )
      )
        return reply(502, { error: "Profile photo could not be removed." });
      return reply(200, { removed: true });
    }
    if (!personal) {
      const room = await fetch(
        "https://firestore.googleapis.com/v1/projects/sneha-611a4/databases/(default)/documents/scRooms/" +
          id,
        {
          headers: { authorization },
          signal: AbortSignal.timeout(10000),
        },
      );
      const fields = room.ok
        ? ((await room.json()) as { fields: Record<string, Field> }).fields
        : null;
      if (
        fields?.kind?.stringValue !== "group" ||
        (fields.owner?.stringValue !== uid &&
          !fields.admins?.arrayValue?.values?.some(
            (v) => v.stringValue === uid,
          ))
      )
        return reply(403, {
          error: "Only owners and admins can change group images.",
        });
    }
    let size = 0;
    const chunks: Buffer[] = [];
    for await (const part of req) {
      size += part.length;
      if (size > maxBytes) return reply(413, { error: "Image too large." });
      chunks.push(part);
    }
    const bytes = Buffer.concat(chunks);
    if (bytes[0] !== 255 || bytes[1] !== 216 || bytes[2] !== 255)
      return reply(400, { error: "Invalid JPEG." });
    const params = {
      allowed_formats: "jpg",
      invalidate: "true",
      overwrite: "true",
      public_id: publicId,
      timestamp: String(Math.floor(Date.now() / 1000)),
      transformation: "c_fill,h_512,w_512",
    };
    const signed = Object.entries(params)
      .map(([k, v]) => k + "=" + v)
      .join("&");
    const signature = createHash("sha256")
      .update(signed + secret)
      .digest("hex");
    const body = new FormData();
    for (const [k, v] of Object.entries({ ...params, signature, api_key: key }))
      body.append(k, v);
    body.append(
      "file",
      new Blob([new Uint8Array(bytes)], { type: "image/jpeg" }),
      "group.jpg",
    );
    const upload = await fetch(
      "https://api.cloudinary.com/v1_1/" + cloud + "/image/upload",
      { method: "POST", body, signal: AbortSignal.timeout(30000) },
    );
    const result = (await upload.json()) as { version?: number };
    if (!upload.ok || !result.version)
      return reply(502, {
        error: "Cloudinary rejected the upload. Try another photo.",
      });
    reply(200, { version: result.version });
  } catch {
    reply(502, { error: "Upload service unavailable. Please try again." });
  }
}
