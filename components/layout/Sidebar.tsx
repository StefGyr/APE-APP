"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
    LayoutDashboard,
    Building2,
    ClipboardCheck,
    FileText,
    Users,
    LogOut,
    Settings
} from "lucide-react";
import { signOut } from "next-auth/react";

export function Sidebar() {
    const pathname = usePathname();
    const { data: session } = useSession();
    const isAdmin = session?.user?.role === "ADMIN";

    const links = [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/dealerships", label: "Autohäuser", icon: Building2 }, // Dealerships
        { href: "/audits", label: "Fokus HO", icon: ClipboardCheck },
        ...(isAdmin ? [
            { href: "/checklists", label: "Checklisten", icon: FileText }, // Builder
            { href: "/users", label: "Benutzer", icon: Users },
        ] : []),
    ];

    return (
        <aside className="w-64 h-screen fixed left-0 top-0 bg-[var(--glass-surface)] backdrop-blur-xl border-r border-[var(--glass-border)] flex flex-col z-40 transition-all duration-300">
            <div className="p-6">
                {/* <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[var(--blue-medium)] to-[var(--purple-medium)]">
                    APE App
                </h2> */}
                <img src="/rpc-logo.png" alt="RPC Logo" className="h-8 object-contain" />
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {links.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname.startsWith(link.href);

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                ? "bg-primary text-white shadow-lg shadow-primary/25"
                                : "hover:bg-white/40 text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            <Icon size={20} />
                            <span className="font-medium">{link.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-white/20">
                <div className="flex items-center gap-3 px-4 py-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs uppercase">
                        {session?.user?.name?.slice(0, 2) || "U"}
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium truncate">{session?.user?.name}</p>
                        <p className="text-xs text-muted-foreground truncate capitalize">{session?.user?.role?.toLowerCase()}</p>
                    </div>
                </div>
                <button
                    onClick={() => signOut()}
                    className="flex items-center gap-3 px-4 py-2 w-full text-red-500 hover:bg-red-50 rounded-lg transition-colors text-sm"
                >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                </button>
            </div>
        </aside>
    );
}
