import { useState } from "react";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Input } from "../../components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";

type Customer = {
    id: number;
    name: string;
    email: string;
    orders: number;
    spent: number;
    joined: string;
};

const fakeCustomers: Customer[] = [
    { id: 1, name: "Sokha Chan", email: "sokha@example.com", orders: 6, spent: 512, joined: "Jan 12, 2026" },
    { id: 2, name: "Dara Kim", email: "dara@example.com", orders: 2, spent: 126, joined: "Mar 3, 2026" },
    { id: 3, name: "Maya Lopez", email: "maya@example.com", orders: 4, spent: 348, joined: "Apr 18, 2026" },
    { id: 4, name: "James Carter", email: "james@example.com", orders: 9, spent: 884, joined: "May 7, 2026" },
    { id: 5, name: "Sreyneang Pich", email: "sreyneang@example.com", orders: 3, spent: 201, joined: "Jul 22, 2026" },
    { id: 6, name: "Aiko Tanaka", email: "aiko@example.com", orders: 1, spent: 0, joined: "Sep 9, 2026" },
    { id: 7, name: "Vuthy Heng", email: "vuthy@example.com", orders: 7, spent: 940, joined: "Oct 15, 2026" },
    { id: 8, name: "Emma Wilson", email: "emma@example.com", orders: 1, spent: 89, joined: "Dec 2, 2026" },
    { id: 9, name: "Rithy Sok", email: "rithy@example.com", orders: 5, spent: 430, joined: "Jan 25, 2026" },
    { id: 10, name: "Olivia Brown", email: "olivia@example.com", orders: 2, spent: 157, joined: "Feb 6, 2026" },
    { id: 11, name: "Chenda Meas", email: "chenda@example.com", orders: 8, spent: 765, joined: "Feb 19, 2026" },
    { id: 12, name: "Liam Nguyen", email: "liam@example.com", orders: 1, spent: 48, joined: "Mar 14, 2026" },
    { id: 13, name: "Sophea Ly", email: "sophea@example.com", orders: 4, spent: 312, joined: "Mar 29, 2026" },
    { id: 14, name: "Noah Smith", email: "noah@example.com", orders: 3, spent: 244, joined: "Apr 4, 2026" },
    { id: 15, name: "Bopha Ros", email: "bopha@example.com", orders: 11, spent: 1120, joined: "Apr 27, 2026" },
    { id: 16, name: "Hana Park", email: "hana@example.com", orders: 2, spent: 183, joined: "May 16, 2026" },
    { id: 17, name: "Visal Chea", email: "visal@example.com", orders: 6, spent: 558, joined: "May 30, 2026" },
    { id: 18, name: "Lucas Martin", email: "lucas@example.com", orders: 1, spent: 72, joined: "Jun 8, 2026" },
    { id: 19, name: "Kunthea Nou", email: "kunthea@example.com", orders: 5, spent: 397, joined: "Jun 21, 2026" },
    { id: 20, name: "Mei Lin", email: "mei@example.com", orders: 7, spent: 689, joined: "Jul 5, 2026" },
    { id: 21, name: "Piseth Long", email: "piseth@example.com", orders: 0, spent: 0, joined: "Jul 31, 2026" },
    { id: 22, name: "Ethan Davis", email: "ethan@example.com", orders: 3, spent: 215, joined: "Aug 11, 2026" },
    { id: 23, name: "Malis Ouk", email: "malis@example.com", orders: 4, spent: 366, joined: "Aug 24, 2026" },
    { id: 24, name: "Arjun Patel", email: "arjun@example.com", orders: 2, spent: 142, joined: "Sep 2, 2026" },
    { id: 25, name: "Theary Keo", email: "theary@example.com", orders: 9, spent: 902, joined: "Sep 28, 2026" },
    { id: 26, name: "Chloe Dubois", email: "chloe@example.com", orders: 1, spent: 89, joined: "Oct 3, 2026" },
    { id: 27, name: "Ratana Phan", email: "ratana@example.com", orders: 3, spent: 276, joined: "Oct 29, 2026" },
    { id: 28, name: "Daniel Garcia", email: "daniel@example.com", orders: 2, spent: 130, joined: "Nov 10, 2026" },
    { id: 29, name: "Nary Sim", email: "nary@example.com", orders: 1, spent: 35, joined: "Nov 26, 2026" },
    { id: 30, name: "Yuki Sato", email: "yuki@example.com", orders: 1, spent: 68, joined: "Dec 18, 2026" },
];

const initials = (name: string) => name.split(" ").map((part) => part[0]).join("").slice(0, 2);

const Customers = () => {
    const [query, setQuery] = useState("");

    const search = query.trim().toLowerCase();
    const visible = fakeCustomers.filter((c) => `${c.name} ${c.email}`.toLowerCase().includes(search));

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">Customers</h1>
                <Input
                    className="w-full bg-white sm:w-64 rounded-none py-4"
                    placeholder="Search name or email"
                    aria-label="Search customers"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </div>

            <div className="overflow-hidden border border-stone-200 bg-white">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-stone-100">
                            <TableHead className="px-4">Customer</TableHead>
                            <TableHead>Orders</TableHead>
                            <TableHead>Joined</TableHead>
                            <TableHead className="px-4 text-right">Total spent</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {visible.map((c) => (
                            <TableRow key={c.id}>
                                <TableCell className="px-4">
                                    <div className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarFallback className="bg-emerald-100 font-semibold text-emerald-800">{initials(c.name)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <div className="font-medium">{c.name}</div>
                                            <div className="text-xs text-stone-500">{c.email}</div>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>{c.orders}</TableCell>
                                <TableCell>{c.joined}</TableCell>
                                <TableCell className="px-4 text-right">${c.spent.toFixed(2)}</TableCell>
                            </TableRow>
                        ))}
                        {visible.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} className="h-32 text-center text-stone-500">No customers match your search.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </>
    );
};

export default Customers;