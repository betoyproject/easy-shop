import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "../../../../components/ui/drawer";
import { updateProduct } from "../services/productService";
import type { Product } from "../types";
import { ProductForm } from "./ProductForm";

type Props = { product?: Product; open: boolean; onOpenChange: (open: boolean) => void };

export function EditProductDrawer({ product, open, onOpenChange }: Props) {
    return (
        <Drawer open={open} onOpenChange={onOpenChange} swipeDirection="right">
            <DrawerContent className="w-full! max-w-xl! rounded-none!">
                <DrawerHeader><DrawerTitle>Edit product</DrawerTitle></DrawerHeader>
                <div className="min-h-0 flex-1 overflow-y-auto p-4">
                    {product && (
                        <ProductForm
                            key={product.id}
                            product={product}
                            onSave={async (values, files, removedUrls) => {
                                await updateProduct(product.id, values, files, removedUrls);
                                onOpenChange(false);
                            }}
                            onCancel={() => onOpenChange(false)}
                        />
                    )}
                </div>
            </DrawerContent>
        </Drawer>
    );
}
