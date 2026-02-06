import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { GlassCard } from "@/components/ui/GlassCard";
import { Printer, ArrowLeft, Mail, Calendar, User, Building, CheckCircle, XCircle, MinusCircle, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { PrintButton } from "./PrintButton";
import { calculateAuditScore } from "@/lib/audit-logic";

export default async function ActionPlanPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const audit = await db.audit.findUnique({
        where: { id },
        include: {
            answers: true,
            dealership: true,
            coach: true,
            template: {
                include: {
                    categories: {
                        orderBy: { order: "asc" },
                        include: {
                            questions: {
                                orderBy: { order: "asc" }
                            }
                        }
                    }
                }
            }
        }
    });

    if (!audit) notFound();

    // Transform answers for calculation
    const answerMap: Record<string, { value: string; score?: number }> = {};
    audit.answers.forEach(a => {
        answerMap[a.questionId] = { value: a.value, score: a.score };
    });

    // Calculate Scores
    const size = audit.dealership?.calculatedSize || (audit as any).cachedSize || "S";
    const stats = calculateAuditScore(answerMap, audit.template.categories.flatMap(c => c.questions), size);

    // Flatten questions for easy lookup
    const questionsMap = new Map();
    audit.template.categories.forEach(c => {
        c.questions.forEach(q => {
            questionsMap.set(q.id, q);
        });
    });

    // Filter deviations (NO answers)
    const deviations = audit.answers.filter(a => a.value === "NO");

    // Sort deviations by question order (conceptually, we need to map back to category order)
    // For now, simple list.

    // Calculate score for header
    // (This logic might be duplicated from AuditRunner/lib, but for display it's fine)

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-20 print:p-0 print:max-w-none print:mx-0 text-gray-900">
            {/* Navigation - Hidden in Print */}
            <div className="flex justify-between items-center print:hidden">
                <Link href={`/audits/${id}`} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors">
                    <ArrowLeft size={20} /> Zurück zum Audit
                </Link>
                <div className="flex gap-3">
                    <PrintButton />

                    <button className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-primary/90">
                        <Mail size={18} /> Als Email senden
                    </button>
                </div>
            </div>

            {/* Print Header */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 print:shadow-none print:border-none print:p-0">
                <div className="flex justify-between items-start border-b border-gray-100 pb-8 mb-8 print:border-gray-300">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Audit Bericht</h1>
                        <p className="text-gray-500 text-lg">{audit.template.title}</p>
                    </div>
                    {/* Logo Placeholder */}
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl print:hidden">
                        A
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12 print:grid-cols-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 print:hidden">
                            <Building size={20} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Standort</p>
                            <p className="font-semibold text-gray-900 leading-tight">{(audit as any).dealershipName || audit.dealership?.name || "Unbekannt"}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-topaz-50 flex items-center justify-center text-topaz-600 print:hidden">
                            <User size={20} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Auditor</p>
                            <p className="font-semibold text-gray-900 leading-tight">{audit.coach?.name || "Unbekannt"}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-600 print:hidden">
                            <Calendar size={20} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Datum</p>
                            <p className="font-semibold text-gray-900 leading-tight">{new Date(audit.createdAt).toLocaleDateString("de-DE")}</p>
                        </div>
                    </div>

                    {/* Overall Score Card */}
                    <div className="bg-indigo-50 rounded-xl p-4 flex items-center justify-between border border-indigo-100 print:border print:border-gray-300 print:bg-white">
                        <div>
                            <p className="text-xs font-bold text-indigo-800 uppercase print:text-gray-600">Gesamtergebnis</p>
                            <p className="text-3xl font-bold text-indigo-900 print:text-black">{Math.round(stats.percentage)}%</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-indigo-600 print:text-gray-500">{stats.totalScore} / {stats.maxScore} Pkt.</p>
                        </div>
                    </div>
                </div>

                {/* Dashboard / Category Overview */}
                <div className="mb-12 break-inside-avoid">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Ergebnis nach Kategorien</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2">
                        {audit.template.categories.map(cat => {
                            const catStats = stats.categoryStats[cat.id] || { total: 0, max: 0, percentage: 0 };
                            return (
                                <div key={cat.id} className="border border-gray-100 rounded-lg p-4 flex justify-between items-center print:border-gray-300">
                                    <div className="flex-1">
                                        <p className="font-medium text-gray-900 mb-2">{cat.title}</p>
                                        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden print:border print:border-gray-200">
                                            <div
                                                className={`h-full rounded-full ${catStats.percentage >= 80 ? 'bg-green-500' : catStats.percentage >= 50 ? 'bg-orange-400' : 'bg-red-500'}`}
                                                style={{ width: `${catStats.percentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                    <div className="ml-6 text-right w-20">
                                        <span className="font-bold text-lg">{Math.round(catStats.percentage)}%</span>
                                        <p className="text-xs text-gray-500">{catStats.total}/{catStats.max}</p>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* MEASURES SECTION (DEVIATIONS) */}
                <div className="mb-12 break-before-page">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <AlertTriangle className="text-orange-500" />
                        Maßnahmenplan ({deviations.length})
                    </h2>

                    {deviations.length === 0 ? (
                        <div className="text-center py-8 bg-green-50 rounded-xl border border-green-100 mb-8">
                            <p className="text-green-800 font-semibold">Keine Abweichungen gefunden! 🎉</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {deviations.map((dev, index) => {
                                const question = audit.template.categories.flatMap(c => c.questions).find(q => q.id === dev.questionId);

                                return (
                                    <div key={dev.id} className="border border-gray-200 rounded-xl p-5 break-inside-avoid print:border-gray-300">
                                        <div className="flex justify-between items-start mb-3">
                                            <p className="font-bold text-gray-900">
                                                {index + 1}. {question?.text || "Frage gelöscht"}
                                            </p>
                                            <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold border border-red-200 print:border-gray-300">
                                                - {dev.score} Pkt. (Manuell)
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 gap-4">
                                            <div className="bg-gray-50 p-3 rounded text-sm text-gray-800 border border-gray-100 print:bg-white print:border-gray-300">
                                                <span className="font-bold text-gray-500 text-xs uppercase block mb-1">Maßnahme:</span>
                                                {dev.measure || "Keine Maßnahme definiert."}
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Verantwortlich</p>
                                                    <div className="h-8 border-b border-gray-300"></div>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Frist</p>
                                                    <div className="h-8 border-b border-gray-300"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* FULL DETAILS LIST */}
                <div className="break-before-page">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Detailauswertung</h2>

                    <div className="space-y-8">
                        {audit.template.categories.map(cat => (
                            <div key={cat.id} className="break-inside-avoid">
                                <h3 className="font-bold text-indigo-900 border-b border-indigo-100 pb-2 mb-4 uppercase text-sm tracking-wider">
                                    {cat.title}
                                </h3>
                                <div className="space-y-1">
                                    {cat.questions.map(q => {
                                        const answer = answerMap[q.id];
                                        const val = answer?.value || "SKIP";

                                        return (
                                            <div key={q.id} className="flex items-start py-2 border-b border-gray-50 last:border-0 print:border-gray-200">
                                                <div className="mt-1 mr-3 min-w-[24px]">
                                                    {val === "YES" && <CheckCircle size={18} className="text-green-600" />}
                                                    {val === "NO" && <XCircle size={18} className="text-red-500" />}
                                                    {val === "SKIP" && <MinusCircle size={18} className="text-gray-300" />}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-sm text-gray-900">{q.text}</p>
                                                </div>
                                                <div className="text-right ml-4 min-w-[60px]">
                                                    {val === "YES" ? (
                                                        <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-1 rounded">JA</span>
                                                    ) : val === "NO" ? (
                                                        <span className="text-xs font-bold text-red-700 bg-red-50 px-2 py-1 rounded">NEIN ({answer?.score || 0})</span>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">-</span>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>


            </div>

            <PrintButton />
        </div>
    );
}

// Helper to extract custom score from answers array (since we stored it as dynamic key or simple field?)
// Wait, in AuditRunner we stored it as `${questionId}_score` in the answers JSON object in Dexie.
// But Prisma `Answer` model has `score` field (Int @default(0)).
// We need to check if we are syncing the custom score to the `score` field in the DB.
// If my sync logic updates the `Answer` table properly, it should be there.
// If not, I need to check `syncAuditData`.

function answersMapScore(answers: any[], qId: string) {
    // In strict Prisma model, `score` is on the answer record. 
    // If the answer record for this question exists, return its score.
    const a = answers.find(an => an.questionId === qId);
    return a ? a.score : 0;
}
