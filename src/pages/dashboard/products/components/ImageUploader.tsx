import { ImagePlus, X } from "lucide-react";
import type { ChangeEvent } from "react";
import type { ImageEntry } from "../types";

type Props = {
    entries: ImageEntry[];
    onAdd: (e: ChangeEvent<HTMLInputElement>) => void;
    onRemove: (index: number) => void;
    disabled: boolean;
};

export function ImageUploader({ entries, onAdd, onRemove, disabled }: Props) {
    return (
        <>
            <p className="mb-2 text-sm font-medium">Images</p>
            <div className="grid grid-cols-3 gap-3">
                {entries.map((entry, index) => (
                    <div key={entry.src} className="relative aspect-square">
                        <img src={entry.src} alt={`Product image ${index + 1}`} className="size-full rounded-lg object-cover" />
                        {index === 0 && <span className="absolute bottom-1 left-1 rounded bg-white px-1.5 text-xs font-medium">Cover</span>}
                        <button type="button" aria-label={`Remove image ${index + 1}`} className="absolute top-1 right-1 rounded-full bg-white p-1 shadow" onClick={() => onRemove(index)}>
                            <X className="size-3.5" />
                        </button>
                    </div>
                ))}
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-stone-300 text-xs text-stone-500 hover:bg-stone-50 focus-within:outline-2 focus-within:outline-emerald-500">
                    <ImagePlus className="size-5" /> Upload
                    <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={onAdd} disabled={disabled} />
                </label>
            </div>
        </>
    );
}
