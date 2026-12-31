import { useState } from "react";
import { Badge } from "../../components/ui/badge";
import { Input } from "../../components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "../../components/ui/tabs";

type Status = "Pending" | "Shipped" | "Delivered" | "Cancelled";

type Order = {
    id: string;
    customer: string;
    email: string;
    date: string;
    items: number;
    total: number;
    status: Status;
};

const fakeOrders: Order[] = [
    { id: "ES-1008", customer: "Sokha Chan", email: "sokha@example.com", date: "Dec 30, 2026", items: 3, total: 149, status: "Pending" },
    { id: "ES-1007", customer: "Dara Kim", email: "dara@example.com", date: "Dec 29, 2026", items: 1, total: 72, status: "Pending" },
    { id: "ES-1006", customer: "Maya Lopez", email: "maya@example.com", date: "Dec 28, 2026", items: 2, total: 116, status: "Shipped" },
    { id: "ES-1005", customer: "James Carter", email: "james@example.com", date: "Dec 27, 2026", items: 4, total: 231, status: "Delivered" },
    { id: "ES-1004", customer: "Sreyneang Pich", email: "sreyneang@example.com", date: "Dec 26, 2026", items: 1, total: 54, status: "Delivered" },
    { id: "ES-1003", customer: "Aiko Tanaka", email: "aiko@example.com", date: "Dec 24, 2026", items: 2, total: 97, status: "Cancelled" },
    { id: "ES-1002", customer: "Vuthy Heng", email: "vuthy@example.com", date: "Dec 22, 2026", items: 5, total: 288, status: "Delivered" },
    { id: "ES-1001", customer: "Emma Wilson", email: "emma@example.com", date: "Dec 21, 2026", items: 1, total: 89, status: "Shipped" },
];

const statusStyles: Record<Status, string> = {
    Pending: "bg-amber-100 text-amber-800",
    Shipped: "bg-sky-100 text-sky-800",
    Delivered: "bg-emerald-100 text-emerald-800",
    Cancelled: "bg-red-100 text-red-800",
};

const tabs = ["All", ...Object.keys(statusStyles)];

const Orders = () => {
    const [status, setStatus] = useState("All");
    const [query, setQuery] = useState("");

    const search = query.trim().toLowerCase();
    const visible = fakeOrders.filter(
        (o) =>
            (status === "All" || o.status === status) &&
            `${o.id} ${o.customer} ${o.email}`.toLowerCase().includes(search)
    );

    return (
        <>
            <h1 className="text-2xl font-bold">Orders</h1>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs value={status} onValueChange={(value) => setStatus(String(value))} className="max-w-full rounded-none overflow-x-auto scrollbar-width:none [&::-webkit-scrollbar]:hidden">
                    <TabsList className="rounded-none">
                        {tabs.map((tab) => (
                            <TabsTrigger key={tab} value={tab} className="rounded-none cursor-pointer">{tab}</TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
                <Input
                    className="w-full bg-white sm:w-64 rounded-none py-4"
                    placeholder="Search order or customer"
                    aria-label="Search orders"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </div>

            <div className="overflow-hidden border border-stone-200 bg-white">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-stone-100">
                            <TableHead className="px-4">Order</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Items</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="px-4 text-right">Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {visible.map((o) => (
                            <TableRow key={o.id}>
                                <TableCell className="px-4 font-medium">{o.id}</TableCell>
                                <TableCell>
                                    <div className="font-medium">{o.customer}</div>
                                    <div className="text-xs text-stone-500">{o.email}</div>
                                </TableCell>
                                <TableCell>{o.date}</TableCell>
                                <TableCell>{o.items}</TableCell>
                                <TableCell><Badge className={statusStyles[o.status]}>{o.status}</Badge></TableCell>
                                <TableCell className="px-4 text-right">${o.total.toFixed(2)}</TableCell>
                            </TableRow>
                        ))}
                        {visible.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center text-stone-500">No orders match your search.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </>
    );
};

export default Orders;