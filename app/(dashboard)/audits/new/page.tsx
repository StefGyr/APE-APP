import { db } from "@/lib/db";
import { createAudit } from "@/app/actions/audits";
import { GlassCard } from "@/components/ui/GlassCard";

export default async function NewAuditPage() {
    const templates = await db.checklistTemplate.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" }
    });

    return (
        <div className="max-w-2xl mx-auto mt-10 mb-20">
            <h1 className="text-2xl font-bold mb-6 text-center">Neue Maßnahme starten</h1>
            <GlassCard className="p-8">
                <form action={createAudit} className="space-y-6">

                    {/* Stammdaten */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg border-b border-gray-200 pb-2">1. Stammdaten</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Name des Autohauses</label>
                                <input
                                    name="dealershipName"
                                    required
                                    placeholder="z.B. Autohaus Müller"
                                    className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Händlernummer</label>
                                <input
                                    name="dealershipNumber"
                                    placeholder="z.B. 12345"
                                    className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Ansprechpartner</label>
                                <input
                                    name="contactPerson"
                                    placeholder="z.B. Herr Schmidt"
                                    className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <label className="text-sm font-medium">Adresse / Ort</label>
                                <input
                                    name="address"
                                    placeholder="Musterstraße 1, 12345 Musterstadt"
                                    className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Mitarbeiterzahlen */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg border-b border-gray-200 pb-2">2. Betriebsgröße (Mitarbeiter)</h3>
                        <p className="text-xs text-muted-foreground">Wird verwendet, um die Größe (S/M/L) automatisch zu berechnen.</p>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Serviceberater</label>
                                <input name="serviceAdvisors" type="number" min="0" defaultValue="0" className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 text-center" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Serviceassistenten</label>
                                <input name="assistants" type="number" min="0" defaultValue="0" className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 text-center" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">KFZ-Mechatroniker</label>
                                <input name="mechanics" type="number" min="0" defaultValue="0" className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 text-center" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Werkstattleiter/Meister</label>
                                <input name="workshopLeaders" type="number" min="0" defaultValue="0" className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 text-center" />
                            </div>
                        </div>
                    </div>

                    {/* Template Wahl */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg border-b border-gray-200 pb-2">3. Checkliste</h3>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Vorlage auswählen</label>
                            <select
                                name="templateId"
                                required
                                className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 focus:ring-2 focus:ring-primary/20 appearance-none"
                            >
                                <option value="">Bitte wählen...</option>
                                {templates.map(t => (
                                    <option key={t.id} value={t.id}>{t.title} (v{t.version})</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="pt-4">
                        <button type="submit" className="w-full py-4 bg-primary text-white font-bold text-lg rounded-xl shadow-lg hover:opacity-90 transition-all">
                            Maßnahme starten 🚀
                        </button>
                    </div>
                </form>
            </GlassCard>
        </div>
    );
}
