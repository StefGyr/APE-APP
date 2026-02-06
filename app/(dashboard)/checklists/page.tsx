import Link from "next/link";
import { db } from "@/lib/db";
import { GlassCard } from "@/components/ui/GlassCard";
import { Plus, Edit, Play } from "lucide-react";
import { ChecklistActions } from "@/components/checklist/ChecklistActions";

export default async function ChecklistsPage() {
    const templates = await db.checklistTemplate.findMany({
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { audits: true, categories: true } } }
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Checklisten</h1>
                    <p className="text-muted-foreground">Verwalten Sie Audit-Vorlagen und Versionen.</p>
                </div>
                <Link
                    href="/checklists/new"
                    className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                >
                    <Plus size={18} />
                    <span>Neue Vorlage</span>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {templates.map((template) => (
                    <GlassCard key={template.id} className="flex flex-col h-full">
                        <div className="flex justify-between items-start mb-2">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${template.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                {template.isActive ? 'Aktiv' : 'Archiviert'}
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">v{template.version}</span>
                                <ChecklistActions id={template.id} isActive={template.isActive} title={template.title} />
                            </div>
                        </div>

                        <h3 className="text-lg font-bold mb-1">{template.title}</h3>
                        <p className="text-xs text-muted-foreground mb-4">
                            Erstellt am {template.createdAt.toLocaleDateString()}
                        </p>

                        <div className="mt-auto flex items-center gap-2 border-t border-gray-100 pt-4">
                            <Link
                                href={`/checklists/${template.id}/builder`}
                                className="flex-1 flex items-center justify-center gap-2 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded text-sm font-medium transition-colors border border-primary/20"
                            >
                                <Edit size={14} />
                                Editor
                            </Link>
                            {template.isActive && (
                                <button className="p-2 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100 transition-colors" title="Audit starten (Test)">
                                    <Play size={16} />
                                </button>
                            )}
                        </div>
                        <div className="mt-2 text-xs text-center text-muted-foreground">
                            {template._count.categories} Kategorien • {template._count.audits} Audits durchgeführt
                        </div>
                    </GlassCard>
                ))}
            </div>
        </div>
    );
}
