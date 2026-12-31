import {
    addDoc, collection, deleteDoc, deleteField, doc, onSnapshot,
    orderBy, query, serverTimestamp, updateDoc,
} from "firebase/firestore";
import { db } from "../../../../firebase";
import type { Product, ProductValues } from "../types";
import { deleteImage, uploadImages } from "./imageService";

const productsRef = collection(db, "products");

// Cleared inputs arrive as undefined, so these fields are removed from the document.
const optionalKeys = [
    "oldPrice", "slug", "description", "sku", "categoryId", "categoryName", "brand",
    "compareAtPrice", "costPrice", "currency", "lowStockThreshold", "hasVariants",
    "variants", "tags", "status", "isFeatured", "weight", "weightUnit",
] as const;

export function subscribeProducts(
    onData: (products: Product[]) => void,
    onError: (error: Error) => void,
) {
    return onSnapshot(
        query(productsRef, orderBy("createdAt", "desc")),
        (snapshot) => onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() } as Product))),
        onError,
    );
}

export async function createProduct(values: ProductValues, files: File[]) {
    const defined = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined));
    const created = await addDoc(productsRef, {
        ...defined,
        color: values.variants?.[0]?.options.color ?? "",
        rating: 4.8,
        createdAt: serverTimestamp(),
    });
    if (files.length) {
        const uploaded = await uploadImages(files);
        await updateDoc(created, { images: [...values.images, ...uploaded] });
    }
}

export async function updateProduct(id: string, values: ProductValues, files: File[], removedUrls: string[]) {
    const productRef = doc(db, "products", id);
    const data: Record<string, unknown> = { ...values, updatedAt: serverTimestamp() };
    for (const key of optionalKeys) data[key] = values[key] ?? deleteField();

    await updateDoc(productRef, data);
    await Promise.all(removedUrls.map(deleteImage));
    if (files.length) {
        const uploaded = await uploadImages(files);
        await updateDoc(productRef, { images: [...values.images, ...uploaded] });
    }
}

export async function deleteProduct(product: Product) {
    await deleteDoc(doc(db, "products", product.id));
    await Promise.all(product.images.map(deleteImage));
}
