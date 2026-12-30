import type { Room } from "./useChat";
import { auth } from "./firebase";

export function imageUrl(room: Room) {
  return (
    "https://res.cloudinary.com/umlyhpmh/image/upload/v" +
    room.imageVersion +
    "/snehachat/groups/" +
    room.id +
    ".jpg"
  );
}

export async function uploadImage(room: Room | null, file: File) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 5 * 1024 * 1024
  )
    throw Error("Choose a JPG, PNG or WebP file up to 5 MB.");
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw Error("Image processing unavailable.");
  }
  const size = Math.min(bitmap.width, bitmap.height);
  context.fillStyle = "#24252d";
  context.fillRect(0, 0, 512, 512);
  context.drawImage(
    bitmap,
    (bitmap.width - size) / 2,
    (bitmap.height - size) / 2,
    size,
    size,
    0,
    0,
    512,
    512,
  );
  bitmap.close();
  const blob = await new Promise<Blob | null>((done) =>
    canvas.toBlob(done, "image/jpeg", 0.9),
  );
  if (!blob || !auth.currentUser) throw Error("Unable to prepare your photo.");
  const response = await fetch(
    room
      ? "/api/group-image?group=" + encodeURIComponent(room.id)
      : "/api/group-image?profile=self",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + (await auth.currentUser.getIdToken()),
        "Content-Type": "image/jpeg",
      },
      body: blob,
    },
  );
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw Error("The image server is unavailable.");
  const data = await response.json();
  if (!response.ok || !Number.isSafeInteger(data.version))
    throw Error(data.error || "Upload failed.");
  return data.version as number;
}
