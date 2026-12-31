import { secondary } from "../styles";
import type { Product } from "../types";
import { Modal } from "./Modal";

type Props = { product?: Product; onClose: () => void; onConfirm: (product: Product) => void };

export function DeleteProductDialog({ product, onClose, onConfirm }: Props) {
    return (
        <Modal open={!!product} onClose={onClose} width="w-[min(28rem,calc(100%-2rem))]">
            <h2 className="text-xl font-bold">Delete product?</h2>
            <p className="mt-3 text-sm text-stone-600">Are you sure you want to delete "{product?.name}"?</p>
            <div className="mt-6 flex justify-end gap-3">
                <button type="button" className={secondary} onClick={onClose}>Cancel</button>
                <button
                    type="button"
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    onClick={() => {
                        onClose();
                        if (product) onConfirm(product);
                    }}
                >
                    Delete
                </button>
            </div>
        </Modal>
    );
}
