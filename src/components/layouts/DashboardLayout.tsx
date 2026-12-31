import { Outlet } from "react-router"
import Sidebar from "./Sidebar"

const DashboardLayouts = () => {
    return (
        <>
            <main className="flex min-h-screen flex-col bg-stone-50 md:flex-row">
                <Sidebar />
                <section className="min-w-0 flex-1 space-y-6 p-4 md:p-8">
                    <Outlet/>
                </section>
            </main>

        </>
    )
}

export default DashboardLayouts