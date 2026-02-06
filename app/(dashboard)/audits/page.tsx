
import { db } from "@/lib/db";
import { GlassCard } from "@/components/ui/GlassCard";
import Link from "next/link";
import { PlusCircle, Calendar, Eye } from "lucide-react";
import { DeleteAuditButton } from "@/components/audit/DeleteAuditButton";

const STATUS_MAP: Record<string, string> = {
    "DRAFT": "Entwurf",
    "OPEN": "Offen",
    "IN_PROGRESS": "In Bearbeitung",
    "COMPLETED": "Abgeschlossen",
    "SYNCED": "Synchronisiert"
};

export default async function AuditsPage() {
    // Determine user role and filter (for now showing all, but could filter by coach)
    const audits = await db.audit.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            template: true,
            coach: true
        }
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Fokus HO</h1>
                    <p className="text-muted-foreground">Übersicht aller durchgeführten und laufenden Themen.</p>
                </div>
                <Link
                    href="/audits/new"
                    className="bg-primary text-white px-4 py-2 rounded-lg font-semibold shadow hover:bg-primary/90 flex items-center gap-2"
                >
                    <PlusCircle size={18} />
                    Neue Checkliste
                </Link>
            </div>

            <div className="grid gap-4">
                {audits.length === 0 ? (
                    <GlassCard className="p-12 text-center text-muted-foreground border-dashed">
                        Noch keine Fokus HOs vorhanden.
                    </GlassCard>
                ) : (
                    audits.map((audit) => (
                        <GlassCard key={audit.id} className="flex items-center justify-between p-4 group hover:border-l-4 hover:border-l-primary transition-all">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm border-2 
                                ${audit.score && audit.score >= 80 ? 'border-green-100 bg-green-50 text-green-700' :
                                        audit.score && audit.score >= 50 ? 'border-yellow-100 bg-yellow-50 text-yellow-700' :
                                            audit.score ? 'border-red-100 bg-red-50 text-red-700' : 'border-gray-100 bg-gray-50 text-gray-500'}`}>
                                    {audit.score ? Math.round(audit.score) + '%' : '-'}
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">{audit.dealershipName || "Unbekanntes Autohaus"}</h3>
                                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <Calendar size={14} />
                                            {new Date(audit.createdAt).toLocaleDateString("de-DE", {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </span>
                                        <span>•</span>
                                        <span>APE: {audit.coach.name}</span>
                                        <span>•</span>
                                        <span className="font-medium text-primary">{audit.template.title}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold 
                                    ${audit.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                                        audit.status === 'SYNCED' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                                    {STATUS_MAP[audit.status] || audit.status}
                                </span>
                                <div className="flex items-center gap-1">
                                    <Link href={`/audits/${audit.id}`} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 hover:text-primary transition-colors" title="Im Appen">
                                        <Eye size={20} />
                                    </Link>
                                    <DeleteAuditButton id={audit.id} />
                                </div>
                            </div>
                        </GlassCard>
                    ))
                )}
            </div>
        </div>
    );
}
