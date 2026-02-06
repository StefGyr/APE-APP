import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { calculateAuditScore } from "@/lib/audit-logic";
import { PrintButton } from "../../(dashboard)/audits/[id]/action-plan/PrintButton"; // Import client button
import { CheckCircle, XCircle, MinusCircle, User, Building, Calendar, Settings, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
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

    // Data Prep
    const answerMap: Record<string, { value: string; score?: number }> = {};
    const questionsMap = new Map();
    audit.answers.forEach(a => {
        answerMap[a.questionId] = { value: a.value, score: a.score };
    });
    audit.template.categories.forEach(c => {
        c.questions.forEach(q => {
            questionsMap.set(q.id, q);
        });
    });

    const size = audit.dealership?.calculatedSize || (audit as any).cachedSize || "S";
    const stats = calculateAuditScore(answerMap, audit.template.categories.flatMap(c => c.questions), size);
    const deviations = audit.answers.filter(a => a.value === "NO");

    const dealershipName = (audit as any).dealershipName || audit.dealership?.name || "Unbekannt";
    const dealerNumber = audit.dealership?.dealerNumber || "-";
    const coachName = audit.coach?.name || "Unbekannt";

    return (
        <div className="max-w-[210mm] mx-auto bg-white min-h-screen p-8 md:p-12 print:p-0 text-gray-900">
            {/* Nav / Controls (Hidden in Print) */}
            <div className="no-print flex justify-between items-center mb-12 bg-gray-50 p-4 rounded-xl border border-gray-200">

                <div className="flex gap-4">
                    <PrintButton />
                </div>
            </div>

            {/* --- PAGE 1: COVER --- */}
            <div className="page-break-after flex flex-col justify-between h-[270mm]">
                <div>
                    <div className="border-b-4 border-indigo-600 pb-8 mb-12">
                        <div className="flex justify-between items-end">
                            <div>
                                <p className="text-indigo-600 font-bold uppercase tracking-widest text-sm mb-2">Maßnahmenplan</p>
                                <h1 className="text-5xl font-extrabold text-gray-900 leading-tight">
                                    {audit.template.title}
                                </h1>
                            </div>
                            <div className="text-right">
                                <p className="text-gray-400 font-medium text-lg">
                                    {new Date(audit.createdAt).toLocaleDateString("de-DE", { year: 'numeric', month: 'long', day: 'numeric' })}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Stammdaten */}
                    <div className="grid grid-cols-2 gap-x-12 gap-y-8 mb-16">
                        <div>
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 border-b border-gray-200 pb-2">Händlerdaten</h3>
                            <div className="space-y-3">
                                <p className="text-2xl font-bold text-gray-900">{dealershipName}</p>
                                <p className="text-gray-600">Händlernummer: {(audit as any).dealershipNumber || dealerNumber}</p>
                                <p className="text-gray-600">{audit.dealership?.address || (audit as any).address || "Keine Adresse"}</p>
                                <p className="text-gray-600 flex items-center gap-2 mt-4">
                                    <span className="font-semibold">Gesprächspartner:</span> {(audit as any).contactPerson || "-"}
                                </p>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 border-b border-gray-200 pb-2">Auditdaten</h3>
                            <div className="space-y-3">
                                <p className="flex justify-between border-b border-gray-100 py-1">
                                    <span className="text-gray-500">Coach</span>
                                    <span className="font-semibold">{coachName}</span>
                                </p>
                                <p className="flex justify-between border-b border-gray-100 py-1">
                                    <span className="text-gray-500">Kategorie (Größe)</span>
                                    <span className="font-semibold">{size}</span>
                                </p>
                                <p className="flex justify-between border-b border-gray-100 py-1">
                                    <span className="text-gray-500">Datum</span>
                                    <span className="font-semibold">{new Date(audit.createdAt).toLocaleDateString("de-DE")}</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Employee Grid */}
                    <div className="bg-gray-50 rounded-xl p-8 border border-gray-100 mb-12">
                        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-6">Mitarbeiter & Ressourcen</h3>
                        <div className="grid grid-cols-4 gap-4 text-center">
                            <div className="p-4 bg-white rounded-lg shadow-sm">
                                <span className="block text-2xl font-bold text-indigo-600">{(audit as any).serviceAdvisors || audit.dealership?.serviceAdvisors || 0}</span>
                                <span className="text-xs text-gray-500 uppercase">Serviceberater</span>
                            </div>
                            <div className="p-4 bg-white rounded-lg shadow-sm">
                                <span className="block text-2xl font-bold text-indigo-600">{(audit as any).mechanics || audit.dealership?.mechanics || 0}</span>
                                <span className="text-xs text-gray-500 uppercase">Mechaniker</span>
                            </div>
                            <div className="p-4 bg-white rounded-lg shadow-sm">
                                <span className="block text-2xl font-bold text-indigo-600">{(audit as any).workshopLeaders || audit.dealership?.workshopLeaders || 0}</span>
                                <span className="text-xs text-gray-500 uppercase">Werkstattleiter</span>
                            </div>
                            <div className="p-4 bg-white rounded-lg shadow-sm">
                                <span className="block text-2xl font-bold text-indigo-600">{(audit as any).assistants || audit.dealership?.assistants || 0}</span>
                                <span className="text-xs text-gray-500 uppercase">Assistenten</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-indigo-600 text-white p-8 rounded-xl flex items-center justify-between">
                    <div>
                        <p className="font-medium opacity-80 mb-1">Gesamtergebnis</p>
                        <p className="text-5xl font-extrabold">{Math.round(stats.percentage)}%</p>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold">{stats.totalScore} / {stats.maxScore}</p>
                        <p className="opacity-80">Mögliche Punkte</p>
                    </div>
                </div>
            </div>

            {/* --- PAGE 2: DASHBOARD CATEGORIES --- */}
            <div className="page-break-after">
                <h2 className="text-2xl font-bold text-gray-900 mb-8 border-b-2 border-gray-200 pb-2">Ergebnis nach Kategorien</h2>

                <div className="space-y-6">
                    {audit.template.categories.map(cat => {
                        const catStats = stats.categoryStats[cat.id] || { total: 0, max: 0, percentage: 0 };
                        return (
                            <div key={cat.id} className="bg-white border border-gray-200 rounded-lg p-6 break-inside-avoid">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold text-lg text-gray-900">{cat.title}</h3>
                                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${catStats.percentage >= 80 ? 'bg-green-100 text-green-700' :
                                        catStats.percentage >= 50 ? 'bg-orange-100 text-orange-700' :
                                            'bg-red-100 text-red-700'
                                        }`}>
                                        {Math.round(catStats.percentage)}%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden mb-2">
                                    <div
                                        className={`h-full rounded-full ${catStats.percentage >= 80 ? 'bg-green-500' : catStats.percentage >= 50 ? 'bg-orange-400' : 'bg-red-500'}`}
                                        style={{ width: `${catStats.percentage}%` }}
                                    ></div>
                                </div>
                                <div className="text-right text-sm text-gray-500">
                                    {catStats.total} von {catStats.max} Punkten erreicht
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* --- PAGE 3: ACTION PLAN --- */}
            <div className="page-break-before">
                <div className="flex justify-between items-center mb-8 border-b-2 border-gray-200 pb-2">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                        <AlertTriangle className="text-orange-500" /> Maßnahmenplan
                    </h2>
                    {/* EDIT LINK */}
                    <div className="no-print">
                        <Link href={`/audits/${id}`} className="text-xs font-bold text-primary border border-primary px-3 py-1 rounded hover:bg-primary/10">
                            ✏️ Bearbeiten
                        </Link>
                    </div>
                </div>

                {deviations.length === 0 ? (
                    <div className="bg-green-50 p-8 rounded-xl text-center border border-green-200">
                        <p className="text-green-800 font-bold text-lg mb-2">Hervorragend!</p>
                        <p className="text-green-700">Es wurden keine Abweichungen festgestellt. Keine Maßnahmen erforderlich.</p>
                    </div>
                ) : (
                    <div>
                        <p className="text-gray-600 mb-8">Folgende Abweichungen wurden festgestellt und erfordern Maßnahmen:</p>
                        <div className="space-y-6">
                            {deviations.map((dev: any, index) => {
                                const question = questionsMap.get(dev.questionId);

                                // Parse Goal from Suggested Measures
                                let goal = "";
                                try {
                                    if (question.suggestedMeasures) {
                                        const suggestions = JSON.parse(question.suggestedMeasures);
                                        if (Array.isArray(suggestions) && suggestions.length > 0) {
                                            goal = suggestions[0].goal || "";
                                        }
                                    }
                                } catch (e) {
                                    console.error("Failed to parse suggested measures", e);
                                }

                                return (
                                    <div key={dev.id} className="border border-gray-300 rounded-lg break-inside-avoid">
                                        <div className="bg-gray-100 p-4 border-b border-gray-300 flex justify-between items-start">
                                            <div>
                                                <span className="text-xs font-bold text-gray-500 uppercase block mb-1">Frage {index + 1}</span>
                                                <p className="font-bold text-gray-900">{question?.text}</p>
                                            </div>
                                            {(dev.score < 0 || dev.score > 0) && (
                                                <span className="bg-white px-2 py-1 rounded text-xs border border-gray-200 font-medium whitespace-nowrap ml-4">
                                                    Score: {dev?.score}
                                                </span>
                                            )}
                                        </div>
                                        <div className="p-4 grid grid-cols-1 md:grid-cols-4 gap-6">
                                            {/* Show Goal if available */}
                                            {goal && (
                                                <div className="md:col-span-4 bg-blue-50 p-2 rounded border border-blue-100 mb-2">
                                                    <span className="text-xs font-bold text-blue-700 uppercase mr-2">Ziel der Maßnahme:</span>
                                                    <span className="text-sm text-blue-900 font-medium">{goal}</span>
                                                </div>
                                            )}

                                            <div className="md:col-span-4">
                                                <p className="text-xs font-bold text-gray-500 uppercase mb-1">Maßnahme</p>
                                                <div className="text-sm text-gray-800 bg-red-50 p-3 rounded border border-red-100">
                                                    {dev.measure || "Keine Maßnahme definiert"}
                                                </div>
                                            </div>

                                            <div className="md:col-span-2">
                                                <p className="text-xs font-bold text-gray-500 uppercase mb-2">Verantwortlich</p>
                                                <div className="p-2 bg-gray-50 border border-gray-200 rounded min-h-[40px] flex items-center">
                                                    {dev.responsible || <span className="text-gray-400 italic">Nicht zugewiesen</span>}
                                                </div>
                                            </div>

                                            <div className="md:col-span-2">
                                                <p className="text-xs font-bold text-gray-500 uppercase mb-2">Status</p>
                                                <div className="p-2 bg-gray-50 border border-gray-200 rounded min-h-[40px] flex items-center">
                                                    {dev.status === "DONE" ? (
                                                        <span className="text-green-600 font-bold flex items-center gap-1"><CheckCircle size={14} /> Erledigt</span>
                                                    ) : dev.status === "IN_PROGRESS" ? (
                                                        <span className="text-orange-600 font-bold flex items-center gap-1">⚡ In Bearbeitung</span>
                                                    ) : (
                                                        <span className="text-red-600 font-bold flex items-center gap-1">⭕ Offen</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* --- PAGE 4: DETAILED EVALUATION --- */}
            <div className="page-break-before">
                <h2 className="text-2xl font-bold text-gray-900 mb-8 border-b-2 border-gray-200 pb-2">Detailauswertung</h2>
                <div className="space-y-8">
                    {audit.template.categories.map(cat => (
                        <div key={cat.id} className="break-inside-avoid">
                            <h3 className="bg-gray-100 p-2 font-bold text-gray-800 text-sm uppercase tracking-wider mb-0 border-l-4 border-indigo-600">
                                {cat.title}
                            </h3>
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
                                    <tr>
                                        <th className="py-2 pl-2 w-10">#</th>
                                        <th className="py-2">Frage</th>
                                        <th className="py-2 text-center w-24">Ergebnis</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {cat.questions.map((q, qIdx) => {
                                        const ans = answerMap[q.id];
                                        const val = ans?.value || "SKIP";

                                        return (
                                            <tr key={q.id} className="border-b border-gray-100 text-gray-700">
                                                <td className="py-3 pl-2 text-gray-400">{qIdx + 1}</td>
                                                <td className="py-3 pr-4">{q.text}</td>
                                                <td className="py-3 text-center">
                                                    {val === "YES" && <span className="font-bold text-green-700">JA</span>}
                                                    {val === "NO" && <span className="font-bold text-red-700">NEIN</span>}
                                                    {val === "SKIP" && <span className="text-gray-400">-</span>}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
}
