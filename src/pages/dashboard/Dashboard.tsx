import { useEffect } from "react";
import { BarChart3, Boxes, ShoppingBag, Users } from "lucide-react";
import { useNavigate } from "react-router";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import { auth } from "../../firebase";

const orders = [
    { id: "#ES-1024", customer: "Sarah M.", items: "3 items", total: "$148.00", status: "Processing" },
    { id: "#ES-1023", customer: "John R.", items: "1 item", total: "$72.00", status: "Shipped" },
    { id: "#ES-1022", customer: "Kim N.", items: "2 items", total: "$96.00", status: "Delivered" },
];

const statusStyles: Record<string, string> = {
    Processing: "bg-amber-100 text-amber-800",
    Shipped: "bg-sky-100 text-sky-800",
    Delivered: "bg-emerald-100 text-emerald-800",
};

export default function Dashboard() {
    const navigate = useNavigate();
    const session = auth.currentUser;
    useEffect(() => {
        if (!session) navigate("/login");
    }, [navigate, session]);

    const stats = [
        { label: "Orders today", value: "24", note: "+12% this week", icon: ShoppingBag },
        { label: "Revenue", value: "$2,840", note: "+8% this week", icon: BarChart3 },
        { label: "Products", value: 0, note: "3 low in stock", icon: Boxes },
        { label: "Customers", value: "1,284", note: "+54 this month", icon: Users },
    ];

    return (
        <>
                <header>
                    <p className="text-sm text-stone-500">Admin dashboard</p>
                    <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                        Good day, {session?.displayName || session?.email?.split("@")[0] || "Admin"}.
                    </h1>
                </header>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map(({ label, value, note, icon: Icon }) => (
                        <Card key={label} className="rounded-sm">
                            <CardHeader>
                                <CardDescription>{label}</CardDescription>
                                <CardTitle className="text-2xl tabular-nums">{value}</CardTitle>
                                <CardAction>
                                    <Icon className="size-5 text-blue-600" />
                                </CardAction>
                            </CardHeader>
                            <CardContent className="text-sm text-stone-500">{note}</CardContent>
                        </Card>
                    ))}
                </div>

                <Card className="rounded-sm">
                    <CardHeader>
                        <CardTitle>Recent orders</CardTitle>
                        <CardDescription>Latest activity</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Order</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Items</TableHead>
                                    <TableHead>Total</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {orders.map((order) => (
                                    <TableRow key={order.id}>
                                        <TableCell className="font-medium">{order.id}</TableCell>
                                        <TableCell>{order.customer}</TableCell>
                                        <TableCell>{order.items}</TableCell>
                                        <TableCell className="tabular-nums">{order.total}</TableCell>
                                        <TableCell>
                                            <Badge className={statusStyles[order.status]}>{order.status}</Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
        </>
    );
}