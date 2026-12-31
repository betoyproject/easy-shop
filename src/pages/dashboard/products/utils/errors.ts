export function saveErrorMessage(error: unknown) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("unsupported field value: undefined") || message.includes("invalid-argument")) {
        return "Could not save the product because one of the optional fields is invalid. Please check the form and try again.";
    }
    if (message.includes("Sign in again")) {
        return "Your session expired. Sign in again before saving.";
    }
    if (message.includes("Image upload failed") || message.includes("image server is unavailable")) {
        return "The product was saved, but the new image could not be uploaded. Please try again.";
    }
    if (message.includes("Image delete failed")) {
        return "The product was saved, but a removed image could not be deleted from Cloudinary.";
    }
    return "Could not save the product. Please try again.";
}

export function deleteErrorMessage(error: unknown) {
    if (!(error instanceof Error)) return "Could not delete the product.";
    return error.message.includes("Image delete failed")
        ? "The product was deleted, but one or more images could not be deleted from Cloudinary."
        : error.message;
}
