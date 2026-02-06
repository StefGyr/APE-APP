import { createChecklistTemplate } from "@/app/actions/checklists";
import { GlassCard } from "@/components/ui/GlassCard";

export default function NewChecklistPage() {
    return (
        <div className="max-w-md mx-auto mt-10">
            <h1 className="text-2xl font-bold mb-6 text-center">Neue Checkliste erstellen</h1>
            <GlassCard className="p-8">
                <form action={createChecklistTemplate} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Titel der Checkliste</label>
                        <input
                            name="title"
                            required
                            placeholder="z.B. Service Audit Q1 2024"
                            className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 focus:ring-2 focus:ring-primary/20"
                        />
                    </div>
                    <button type="submit" className="w-full py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:opacity-90 transition-all">
                        Erstellen & Editor öffnen
                    </button>
                </form>
            </GlassCard>
        </div>
    );
}
