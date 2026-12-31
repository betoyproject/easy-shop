import { useState, type FormEvent } from "react";
import type { Product, SaveProduct } from "../types";
import { saveErrorMessage } from "../utils/errors";
import { toFormState, toProductValues, type SetField } from "../utils/productForm";
import { useProductImages } from "./useProductImages";
import { useVariants } from "./useVariants";

export function useProductForm(product: Product | undefined, onSave: SaveProduct) {
    const [form, setForm] = useState(() => toFormState(product));
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const variants = useVariants(product?.variants, Number(form.price) || 0);
    const images = useProductImages(product?.images, setError);

    const setField: SetField = (key, value) => setForm((current) => ({ ...current, [key]: value }));

    async function submit(e: FormEvent) {
        e.preventDefault();
        if (images.entries.length === 0) return setError("Upload at least one image.");
        const values = toProductValues(form, variants.items, images.entries);
        if (!values) return setError("Enter valid prices.");
        setBusy(true);
        setError("");
        try {
            await onSave(values, images.newFiles, images.removedUrls);
        } catch (err) {
            setError(saveErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return { form, setField, variants, images, error, busy, submit };
}
