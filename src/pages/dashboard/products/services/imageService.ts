import { auth } from "../../../../firebase";

const ENDPOINT = "/api/product-image";

async function authHeader(action: "uploading" | "deleting") {
    const user = auth.currentUser;
    if (!user) throw Error(`Sign in again before ${action}.`);
    return "Bearer " + (await user.getIdToken());
}

export async function uploadImage(file: File) {
    const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { Authorization: await authHeader("uploading"), "Content-Type": file.type },
        body: file,
    });
    const data = await response.json() as { secure_url?: string; error?: string };
    if (!response.ok || !data.secure_url) throw Error(data.error || "Image upload failed.");
    return data.secure_url;
}

export function uploadImages(files: File[]) {
    return Promise.all(files.map(uploadImage));
}

function cloudinaryPublicId(url: string) {
    const match = url.match(/\/image\/upload\/v\d+\/(.+)\.[^/.]+$/);
    return match?.[1] ? decodeURIComponent(match[1]) : undefined;
}

export async function deleteImage(url: string) {
    const Authorization = await authHeader("deleting");
    const publicId = cloudinaryPublicId(url);
    if (!publicId?.startsWith("easy-shop/products/")) return;
    const response = await fetch(ENDPOINT, {
        method: "DELETE",
        headers: { Authorization, "Content-Type": "application/json" },
        body: JSON.stringify({ public_id: publicId }),
    });
    if (!response.ok) throw Error("Image delete failed.");
}
