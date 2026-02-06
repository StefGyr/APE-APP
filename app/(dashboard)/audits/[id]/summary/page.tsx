import { db } from "@/lib/db";
import { GlassCard } from "@/components/ui/GlassCard";
import { calculateAuditScore, getQuestionWeight } from "@/lib/audit-logic";
import Link from "next/link";
import { ArrowLeft, CheckCircle } from "lucide-react";

export default async function AuditSummaryPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const audit = await db.audit.findUnique({
        where: { id },
        include: { answers: true, dealership: true, template: { include: { categories: { include: { questions: true } } } } }
    });

    if (!audit) return <div>Nicht gefunden</div>;

    const size = audit.dealership?.manualSize || audit.dealership?.calculatedSize || audit.cachedSize || "S";

    // Transform answers for calc
    const answerMap: Record<string, string> = {};
    audit.answers.forEach(a => answerMap[a.questionId] = a.value);

    const allQuestions = audit.template.categories.flatMap(c => c.questions);
    const stats = calculateAuditScore(answerMap, allQuestions, size);

    // Filter measures
    const measures = audit.answers.filter(a => a.value === "NO" && a.measure);

    return (
        <div className="space-y-6 max-w-4xl mx-auto pb-10">
            <Link href={`/audits/${audit.id}`} className="flex items-center gap-2 text-indigo-600 font-medium">
                <ArrowLeft size={16} /> Zurück zum Audit
            </Link>

            <GlassCard className="p-8 text-center bg-gradient-to-br from-indigo-50 to-purple-50">
                <h1 className="text-3xl font-bold mb-2">Audit Abschlussbericht</h1>
                <p className="text-lg text-muted-foreground mb-6">{audit.dealership?.name || audit.dealershipName || "Unbekanntes Autohaus"}</p>

                <div className="flex justify-center items-center gap-8 mb-8">
                    <div className="text-center">
                        <div className="text-4xl font-bold text-primary">{Math.round(stats.percentage)}%</div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Gesamtscore</div>
                    </div>
                    <div className="h-12 w-px bg-gray-200"></div>
                    <div className="text-center">
                        <div className="text-4xl font-bold text-gray-800">{stats.totalScore} / {stats.maxScore}</div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Punkte</div>
                    </div>
                </div>

                <button className="bg-green-600 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-green-700 transition-colors flex items-center gap-2 mx-auto">
                    <CheckCircle /> Bericht senden (PDF)
                </button>
            </GlassCard>

            <h2 className="text-2xl font-bold mt-8 mb-4">Aktionsplan / Maßnahmen</h2>
            {measures.length === 0 ? (
                <GlassCard className="p-8 text-center text-muted-foreground">
                    Keine Maßnahmen erforderlich. Perfektes Ergebnis!
                </GlassCard>
            ) : (
                <div className="space-y-4">
                    {measures.map(m => {
                        const q = allQuestions.find(q => q.id === m.questionId);
                        return (
                            <GlassCard key={m.id} className="border-l-4 border-l-red-500">
                                <p className="font-bold text-gray-800 mb-2">{q?.text}</p>
                                <div className="bg-red-50 p-3 rounded text-red-900 border border-red-100">
                                    <span className="font-bold text-xs uppercase text-red-400 block mb-1">Maßnahme:</span>
                                    {m.measure}
                                </div>
                            </GlassCard>
                        )
                    })}
                </div>
            )}
        </div>
    );
}
