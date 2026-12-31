import { Plus } from "lucide-react";
import { useState } from "react";
import { DeleteProductDialog } from "./components/DeleteProductDialog";
import { EditProductDrawer } from "./components/EditProductDrawer";
import { Modal } from "./components/Modal";
import { ProductForm } from "./components/ProductForm";
import { ProductTable } from "./components/ProductTable";
import { useProducts } from "./hooks/useProducts";
import { createProduct } from "./services/productService";
import { primary } from "./styles";
import type { Product } from "./types";

const Products = () => {
    const { products, loading, error, remove } = useProducts();
    const [createOpen, setCreateOpen] = useState(false);
    const [editing, setEditing] = useState<Product>();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [pendingDelete, setPendingDelete] = useState<Product>();

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Products</h1>
                <button type="button" className={primary} onClick={() => setCreateOpen(true)}><Plus className="size-4" /> Add product</button>
            </div>
            {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {loading ? <p className="mt-8 text-stone-500">Loading products...</p> : (
                <ProductTable
                    products={products}
                    onEdit={(product) => { setEditing(product); setDrawerOpen(true); }}
                    onDelete={setPendingDelete}
                />
            )}

            <Modal open={createOpen} onClose={() => setCreateOpen(false)} width="w-[min(32rem,calc(100%-2rem))]">
                <h2 className="mb-5 text-xl font-bold">Add product</h2>
                <ProductForm
                    onSave={async (values, files) => {
                        await createProduct(values, files);
                        setCreateOpen(false);
                    }}
                    onCancel={() => setCreateOpen(false)}
                />
            </Modal>

            <DeleteProductDialog product={pendingDelete} onClose={() => setPendingDelete(undefined)} onConfirm={(product) => void remove(product)} />
            <EditProductDrawer product={editing} open={drawerOpen} onOpenChange={setDrawerOpen} />
        </>
    );
};

export default Products;
