import { input } from "../styles";
import type { Category } from "../types";
import type { FormState, SetField } from "../utils/productForm";

const fields = [
    { key: "name", label: "Name", type: "text", required: true },
    { key: "price", label: "Price ($)", type: "number", required: true },
    { key: "oldPrice", label: "Old price ($)", type: "number", required: false },
] as const;

export function BasicFields({ form, setField }: { form: FormState; setField: SetField }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2">
            {fields.map(({ key, label, type, required }) => (
                <label key={key} className={`text-sm font-medium ${key === "name" ? "sm:col-span-2" : ""}`}>
                    {label}
                    <input
                        className={input}
                        type={type}
                        required={required}
                        min={type === "number" ? "0.01" : undefined}
                        step={type === "number" ? "0.01" : undefined}
                        value={form[key]}
                        onChange={(e) => setField(key, e.target.value)}
                    />
                </label>
            ))}
            <label className="text-sm font-medium">
                Category
                <select className={input} value={form.category} onChange={(e) => setField("category", e.target.value as Category)}>
                    <option>Women</option>
                    <option>Men</option>
                    <option>Kids</option>
                </select>
            </label>
        </div>
    );
}
