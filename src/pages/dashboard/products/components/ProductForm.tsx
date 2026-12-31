import { useProductForm } from "../hooks/useProductForm";
import { primary, secondary } from "../styles";
import type { Product, SaveProduct } from "../types";
import { BasicFields } from "./BasicFields";
import { DetailFields } from "./DetailFields";
import { ImageUploader } from "./ImageUploader";
import { VariantList } from "./VariantList";

type Props = { product?: Product; onSave: SaveProduct; onCancel: () => void };

export function ProductForm({ product, onSave, onCancel }: Props) {
    const { form, setField, variants, images, error, busy, submit } = useProductForm(product, onSave);

    return (
        <form onSubmit={submit} className="space-y-5">
            <BasicFields form={form} setField={setField} />
            <DetailFields form={form} setField={setField} />
            <VariantList {...variants} />
            <div>
                <ImageUploader entries={images.entries} onAdd={images.add} onRemove={images.remove} disabled={busy} />
                {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
            </div>
            <div className="flex justify-end gap-3">
                <button type="button" className={secondary} onClick={onCancel} disabled={busy}>Cancel</button>
                <button type="submit" className={primary} disabled={busy}>{busy ? "Saving..." : product ? "Save changes" : "Add product"}</button>
            </div>
        </form>
    );
}
