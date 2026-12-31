import { createHash, randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

const firebaseKey = "AIzaSyB5AYWwEiv8uFdijfN__EDLVE_KAJtDW_I";
const projectId = "easy-shop-bd702";
const maxBytes = 5 * 1024 * 1024;

export default async function productImage(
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
  if (!["POST", "DELETE"].includes(req.method || ""))
    return reply(405, { error: "POST or DELETE required." });
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer "))
    return reply(401, { error: "Sign in first." });
  const contentType = req.headers["content-type"];
  if (
    req.method === "POST" &&
    !["image/jpeg", "image/png", "image/webp"].includes(contentType || "")
  )
    return reply(415, { error: "Expected a JPG, PNG or WebP image." });
  const {
    CLOUDINARY_API_KEY: key,
    CLOUDINARY_API_SECRET: secret,
    CLOUDINARY_CLOUD_NAME: cloud,
  } = process.env;
  if (!key || !secret || !cloud)
    return reply(503, { error: "Cloudinary is not configured on this server." });

  try {
    const account = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + firebaseKey,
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

    const roleResponse = await fetch(
      "https://firestore.googleapis.com/v1/projects/" + projectId +
        "/databases/(default)/documents/easyShopUsers/" + uid,
      {
        headers: { authorization },
        signal: AbortSignal.timeout(10000),
      },
    );
    const roleData = roleResponse.ok
      ? ((await roleResponse.json()) as { fields?: { role?: { stringValue?: string } } })
      : null;
    if (roleData?.fields?.role?.stringValue !== "admin")
      return reply(403, { error: "Only administrators can upload product images." });

    if (req.method === "DELETE") {
      let raw = "";
      for await (const part of req) raw += part.toString();
      let publicId = "";
      try {
        publicId = (JSON.parse(raw) as { public_id?: string }).public_id || "";
      } catch {
        return reply(400, { error: "Expected a public_id." });
      }
      if (!publicId.startsWith("easy-shop/products/"))
        return reply(400, { error: "Invalid product image." });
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
      const destroyed = await fetch(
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
      const result = await destroyed.json() as { result?: string };
      if (!destroyed.ok || !["ok", "not found"].includes(result.result || ""))
        return reply(502, { error: "Cloudinary could not delete the image." });
      return reply(200, { deleted: true });
    }

    let size = 0;
    const chunks: Buffer[] = [];
    for await (const part of req) {
      size += part.length;
      if (size > maxBytes) return reply(413, { error: "Image too large." });
      chunks.push(part);
    }
    const bytes = Buffer.concat(chunks);
    if (bytes.length === 0) return reply(400, { error: "Empty image." });
    const timestamp = String(Math.floor(Date.now() / 1000));
    const publicId = "easy-shop/products/" + randomUUID();
    const params = {
      folder: "easy-shop/products",
      public_id: publicId,
      timestamp,
    };
    const signature = createHash("sha256")
      .update(Object.entries(params).map(([k, v]) => k + "=" + v).join("&") + secret)
      .digest("hex");
    const body = new FormData();
    for (const [k, v] of Object.entries({ ...params, signature, api_key: key }))
      body.append(k, v);
    body.append(
      "file",
      new Blob([new Uint8Array(bytes)], { type: contentType }),
      "product." + (contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg"),
    );
    const upload = await fetch(
      "https://api.cloudinary.com/v1_1/" + cloud + "/image/upload",
      { method: "POST", body, signal: AbortSignal.timeout(30000) },
    );
    const result = await upload.json() as { secure_url?: string; error?: { message?: string } };
    if (!upload.ok || !result.secure_url)
      return reply(502, { error: result.error?.message || "Cloudinary rejected the upload." });
    reply(200, { secure_url: result.secure_url });
  } catch {
    reply(502, { error: "Upload service unavailable. Please try again." });
  }
}
