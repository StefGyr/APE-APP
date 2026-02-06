import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { GlassCard } from "@/components/ui/GlassCard";
import Link from "next/link";
import { ClipboardList, PlusCircle, History, Building2 } from "lucide-react";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  // Fetch some quick stats
  const auditCount = await db.audit.count({ where: { coachId: session.user.id } });
  const recentAudits = await db.audit.findMany({
    where: { coachId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 3,
    include: { template: true } // Removed dealership include as it might be null for one-offs
  });

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="heading-xl tracking-tight">
            Hallo, <span className="text-gradient">{session.user.name || "APE"}!</span> 👋
          </h1>
          <p className="text-muted-foreground text-lg mt-1">Willkommen zurück. Was möchtest du heute tun?</p>
        </div>
        <Link
          href="/audits/new"
          className="bg-primary text-white px-8 py-4 rounded-xl font-bold shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-1 transition-all flex items-center gap-2"
        >
          <PlusCircle className="w-6 h-6" />
          Neue Maßnahme starten
        </Link>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard intensity="high" className="p-6 flex items-center gap-4 glass-interactive cursor-default">
          <div className="p-4 bg-blue-500/10 text-blue-600 rounded-2xl">
            <ClipboardList className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-wide">Durchgeführte Fokus HOs</p>
            <h3 className="text-3xl font-bold text-foreground">{auditCount}</h3>
          </div>
        </GlassCard>

        {/* Placeholder for future stats */}
        <GlassCard intensity="low" className="p-6 flex items-center gap-4 opacity-70">
          <div className="p-4 bg-primary/10 text-primary rounded-2xl">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-wide">Besuchte Händler</p>
            <h3 className="text-3xl font-bold text-foreground">-</h3>
          </div>
        </GlassCard>

        <GlassCard intensity="low" className="p-6 flex items-center gap-4 opacity-70">
          <div className="p-4 bg-green-500/10 text-green-600 rounded-2xl">
            <History className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-wide">Letzte Aktivität</p>
            <h3 className="text-3xl font-bold text-foreground">Heute</h3>
          </div>
        </GlassCard>
      </div>

      {/* Recent Activity */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">Letzte Fokus HOs</h2>

        {recentAudits.length === 0 ? (
          <GlassCard className="p-12 text-center text-muted-foreground border-dashed">
            Noch keine Fokus HOs durchgeführt. Starte jetzt deinen ersten!
          </GlassCard>
        ) : (
          <div className="grid gap-4">
            {recentAudits.map((audit) => (
              <Link key={audit.id} href={`/audits/${audit.id}`}>
                <GlassCard className="p-6 hover:shadow-lg transition-all border-l-4 border-l-transparent hover:border-l-primary group flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center font-bold text-xl text-gray-500 group-hover:bg-primary/10 group-hover:text-primary transition-colors shadow-inner">
                      {audit.score ? Math.round(audit.score) : "-"}%
                    </div>
                    <div>
                      <h4 className="font-bold text-xl mb-1">{audit.dealershipName || "Unbekanntes Autohaus"}</h4>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <span className="font-semibold text-primary">{audit.template.title}</span>
                        <span>•</span>
                        {new Date(audit.createdAt).toLocaleDateString("de-DE", { day: '2-digit', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <div className={`px-4 py-2 rounded-xl font-semibold text-sm ${audit.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {audit.status}
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

