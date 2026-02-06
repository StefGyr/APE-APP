import { Sidebar } from "@/components/layout/Sidebar";
import { OfflineIndicator } from "@/components/ui/OfflineIndicator";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen">
            <Sidebar />
            <main className="pl-64 min-h-screen">
                <div className="p-8 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
            <OfflineIndicator />
        </div>
    );
}
