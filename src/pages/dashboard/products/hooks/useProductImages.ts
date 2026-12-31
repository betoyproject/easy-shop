import { useState, type ChangeEvent } from "react";
import type { ImageEntry } from "../types";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

export function useProductImages(initial: string[] = [], setError: (message: string) => void) {
    const [entries, setEntries] = useState<ImageEntry[]>(() => initial.map((src) => ({ src })));

    function add(e: ChangeEvent<HTMLInputElement>) {
        const files = Array.from(e.target.files ?? []);
        e.target.value = "";
        if (files.some((file) => !TYPES.includes(file.type) || file.size > MAX_SIZE)) {
            setError("Choose JPG, PNG or WebP images up to 5 MB each.");
            return;
        }
        setEntries((current) => [...current, ...files.map((file) => ({ src: URL.createObjectURL(file), file }))]);
        setError("");
    }

    function remove(index: number) {
        const entry = entries[index];
        if (entry.file) URL.revokeObjectURL(entry.src);
        setEntries((current) => current.filter((_, i) => i !== index));
    }

    return {
        entries,
        add,
        remove,
        newFiles: entries.flatMap((entry) => (entry.file ? [entry.file] : [])),
        removedUrls: initial.filter((src) => !entries.some((entry) => entry.src === src)),
    };
}
