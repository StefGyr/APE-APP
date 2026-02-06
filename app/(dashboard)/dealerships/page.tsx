import Link from "next/link";
import { db } from "@/lib/db";
import { GlassCard } from "@/components/ui/GlassCard";
import { Plus } from "lucide-react";
import { getDealershipColor, getDealershipSizeLabel } from "@/lib/dealership-logic";

export default async function DealershipsPage() {
    const dealerships = await db.dealership.findMany({
        orderBy: { name: "asc" },
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Autohäuser</h1>
                    <p className="text-muted-foreground">Verwalten Sie Ihre Standorte und Händlerdaten.</p>
                </div>
                <Link
                    href="/dealerships/new"
                    className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                >
                    <Plus size={18} />
                    <span>Neues Autohaus</span>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dealerships.map((dealership) => {
                    const size = dealership.manualSize || dealership.calculatedSize || "S";

                    return (
                        <Link key={dealership.id} href={`/dealerships/${dealership.id}`} className="group block">
                            <GlassCard className="h-full hover:border-primary/50 transition-all hover:shadow-xl hover:-translate-y-1">
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`px-2 py-1 rounded text-xs font-semibold border ${getDealershipColor(size)}`}>
                                        {getDealershipSizeLabel(size)}
                                    </div>
                                    <span className="text-xs text-muted-foreground font-mono">#{dealership.dealerNumber}</span>
                                </div>

                                <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors">{dealership.name}</h3>
                                <p className="text-sm text-muted-foreground mb-4 truncate">{dealership.address || "Keine Adresse"}</p>

                                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mt-auto border-t border-gray-100 pt-3">
                                    <div>Service: {dealership.serviceAdvisors}</div>
                                    <div>Mechaniker: {dealership.mechanics}</div>
                                </div>
                            </GlassCard>
                        </Link>
                    );
                })}

                {dealerships.length === 0 && (
                    <div className="col-span-full py-12 text-center text-muted-foreground bg-white/30 rounded-2xl border border-dashed border-gray-300">
                        <p>Noch keine Autohäuser angelegt.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
