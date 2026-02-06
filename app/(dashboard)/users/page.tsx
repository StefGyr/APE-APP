import { db } from "@/lib/db";
import { GlassCard } from "@/components/ui/GlassCard";
import { Plus, Trash2, User as UserIcon, Shield } from "lucide-react";
import Link from "next/link";
import { deleteUser } from "@/app/actions/users";

export default async function UsersPage() {
    const users = await db.user.findMany({ orderBy: { name: "asc" } });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Benutzer</h1>
                    <p className="text-muted-foreground">Verwalten Sie Admins und Coaches.</p>
                </div>
                <Link
                    href="/users/new"
                    className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                >
                    <Plus size={18} />
                    <span>Neuer Benutzer</span>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.map((user) => (
                    <GlassCard key={user.id} className="flex flex-col h-full relative group">
                        <div className="flex items-center gap-4 mb-4">
                            <div className={`p-3 rounded-full ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                                {user.role === 'ADMIN' ? <Shield size={24} /> : <UserIcon size={24} />}
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">{user.name}</h3>
                                <span className={`text-xs px-2 py-0.5 rounded font-bold ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                    {user.role}
                                </span>
                            </div>
                        </div>

                        <p className="text-sm text-muted-foreground break-all">{user.email}</p>

                        <form action={deleteUser.bind(null, user.id)} className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="text-gray-400 hover:text-red-500 p-2">
                                <Trash2 size={16} />
                            </button>
                        </form>
                    </GlassCard>
                ))}
            </div>
        </div>
    );
}
