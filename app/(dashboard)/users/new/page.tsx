import { createUser } from "@/app/actions/users";
import { GlassCard } from "@/components/ui/GlassCard";

export default function NewUserPage() {
    return (
        <div className="max-w-md mx-auto mt-10">
            <h1 className="text-2xl font-bold mb-6 text-center">Neuen Benutzer anlegen</h1>
            <GlassCard className="p-8">
                <form action={createUser} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Name</label>
                        <input
                            name="name"
                            required
                            placeholder="Max Mustermann"
                            className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">E-Mail</label>
                        <input
                            name="email"
                            type="email"
                            required
                            placeholder="max@example.com"
                            className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Rolle</label>
                        <select
                            name="role"
                            className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 focus:ring-2 focus:ring-primary/20"
                        >
                            <option value="COACH">Coach</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>

                    <button type="submit" className="w-full py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:opacity-90 transition-all">
                        Benutzer erstellen
                    </button>
                </form>
            </GlassCard>
        </div>
    );
}
