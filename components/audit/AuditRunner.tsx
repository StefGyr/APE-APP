"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { getQuestionWeight, calculateAuditScore } from "@/lib/audit-logic";
import { Check, X, Minus, Cloud, CloudOff } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { localDB } from "@/lib/dexie";
import { syncAuditData } from "@/app/actions/audit-sync";

// Types
type Props = {
    audit: any;
    template: any;
    dealership: any;
};

export function AuditRunner({ audit, template, dealership }: Props) {
    const size = dealership.manualSize || dealership.calculatedSize || "S";
    const [dealerNum, setDealerNum] = useState(audit.dealershipNumber || "");

    // 1. Load data from Dexie
    const localData = useLiveQuery(
        () => localDB.audits.get(audit.id)
    );

    // 2. Initialize Dexie if empty
    useEffect(() => {
        localDB.audits.get(audit.id).then(exists => {
            if (!exists) {
                const initial: Record<string, string> = {};
                const initialMeasures: Record<string, string> = {};
                const initialResponsible: Record<string, string> = {};
                const initialStatus: Record<string, string> = {};

                audit.answers.forEach((a: any) => {
                    initial[a.questionId] = a.value;
                    if (a.measure) initialMeasures[a.questionId] = a.measure;
                    if (a.responsible) initialResponsible[a.questionId] = a.responsible;
                    if (a.status) initialStatus[a.questionId] = a.status;
                });

                localDB.audits.put({
                    id: audit.id,
                    dealershipName: dealership.name || "Autohaus",
                    templateTitle: template.title,
                    answers: initial,
                    measures: initialMeasures,
                    responsible: initialResponsible,
                    status: initialStatus,
                    isSynced: 1,
                    lastModified: Date.now()
                });
            }
        });
    }, [audit, dealership, template.title]);

    const answers = localData?.answers || {};
    const measures = localData?.measures || {};
    const responsible = localData?.responsible || {};
    const status = localData?.status || {};
    const isSynced = localData?.isSynced === 1;

    // 3. Sync Logic
    useEffect(() => {
        if (localData && localData.isSynced === 0) {
            const timeout = setTimeout(async () => {
                try {
                    if (navigator.onLine) {
                        await syncAuditData(
                            audit.id,
                            localData.answers,
                            localData.measures,
                            localData.responsible || {},
                            localData.status || {},
                            dealerNum
                        );
                        await localDB.audits.update(audit.id, { isSynced: 1 });
                    }
                } catch (e) {
                    console.error("Sync failed", e);
                }
            }, 2000); // Debounce
            return () => clearTimeout(timeout);
        }
    }, [localData, audit.id, dealerNum]);


    // Scoring
    const allQuestions = template.categories.flatMap((c: any) => c.questions);
    const stats = calculateAuditScore(answers, allQuestions, size);

    const handleAnswer = async (qId: string, val: string) => {
        const newAnswers = { ...answers, [qId]: val };
        await localDB.audits.update(audit.id, {
            answers: newAnswers,
            isSynced: 0,
            lastModified: Date.now()
        });
    };

    const handleMeasure = async (qId: string, text: string) => {
        const newMeasures = { ...measures, [qId]: text };
        await localDB.audits.update(audit.id, {
            measures: newMeasures,
            isSynced: 0,
            lastModified: Date.now()
        });
    };

    const handleResponsible = async (qId: string, text: string) => {
        const newResponsible = { ...responsible, [qId]: text };
        await localDB.audits.update(audit.id, {
            responsible: newResponsible,
            isSynced: 0,
            lastModified: Date.now()
        });
    };

    const handleStatus = async (qId: string, text: string) => {
        const newStatus = { ...status, [qId]: text };
        await localDB.audits.update(audit.id, {
            status: newStatus,
            isSynced: 0,
            lastModified: Date.now()
        });
    };

    const handleCustomScore = async (qId: string, val: number) => {
        const newAnswers = { ...answers, [`${qId}_score`]: val.toString() };
        await localDB.audits.update(audit.id, {
            answers: newAnswers,
            isSynced: 0,
            lastModified: Date.now()
        });
    };

    if (!localData) return <div className="p-8 text-center">Lade Audit Daten...</div>;

    return (
        <div className="space-y-6 max-w-4xl mx-auto pb-24">
            {/* Sticky Header with Score */}
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-lg border-b border-gray-200 -mx-4 px-8 py-4 shadow-sm">
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="font-bold text-lg text-gray-900 leading-tight mb-1">{dealership.name}</h2>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500">
                            <span>Größe: <strong>{size}</strong></span>

                            {/* Händlernummer Integrated */}
                            <div className="flex items-center gap-1.5 bg-gray-100/50 hover:bg-gray-100 px-2 py-0.5 rounded transition-colors cursor-text" onClick={() => document.getElementById('dealer-num-input')?.focus()}>
                                <span className="font-medium text-gray-600">Nr:</span>
                                <input
                                    id="dealer-num-input"
                                    type="text"
                                    value={dealerNum}
                                    onChange={(e) => {
                                        setDealerNum(e.target.value);
                                        localDB.audits.update(audit.id, { isSynced: 0, lastModified: Date.now() });
                                    }}
                                    className="bg-transparent border-none p-0 focus:ring-0 text-gray-900 font-semibold w-20 placeholder:text-gray-400 placeholder:font-normal"
                                    placeholder="Eingeben..."
                                />
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        {isSynced ? (
                            <span className="text-green-600 flex items-center gap-1 text-xs font-medium bg-green-50 px-2 py-1 rounded">
                                <Cloud size={14} /> Gespeichert
                            </span>
                        ) : (
                            <span className="text-orange-500 flex items-center gap-1 text-xs font-medium bg-orange-50 px-2 py-1 rounded">
                                <CloudOff size={14} /> Nicht synchronisiert
                            </span>
                        )}
                        <div className="text-2xl font-bold text-primary">
                            {Math.round(stats.percentage)}%
                        </div>
                    </div>
                </div>
            </div>

            {template.categories.map((category: any) => (
                <div key={category.id} className="space-y-4">
                    <h3 className="text-xl font-bold text-indigo-900 border-l-4 border-primary pl-3">
                        {category.title}
                    </h3>

                    {category.questions.map((q: any) => {
                        const weight = getQuestionWeight(q, size);
                        const currentVal = answers[q.id];

                        return (
                            <GlassCard key={q.id} className={`p-6 transition-all border-l-4 bg-white/80 dark:bg-slate-900/50 ${currentVal === 'YES' ? 'border-l-green-500' :
                                currentVal === 'NO' ? 'border-l-red-500' : 'border-l-transparent'
                                }`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1 mr-4">
                                        <p className="font-medium text-lg text-gray-900 dark:text-gray-100">{q.text}</p>
                                        {q.description && (
                                            <p className="text-sm text-gray-500 mt-1">{q.description}</p>
                                        )}
                                        {q.helpText && (
                                            <div className="mt-2 text-xs bg-amber-50 text-amber-800 p-2 rounded border border-amber-100 flex gap-2">
                                                <span>💡</span>
                                                <span className="whitespace-pre-wrap">{q.helpText.replace("💡 Bewertungshilfe: ", "")}</span>
                                            </div>
                                        )}
                                        <span className="text-xs font-semibold text-[var(--blue-light)] border border-[var(--blue-dark)] px-2 py-0.5 rounded mt-2 inline-block">
                                            Max. Punkte: {weight}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex gap-2 mb-4">
                                    <button
                                        onClick={() => handleAnswer(q.id, "YES")}
                                        className={`flex-1 py-3 mobile-touch-target rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${currentVal === "YES"
                                            ? "bg-green-600 text-white shadow-lg scale-[1.02]"
                                            : "bg-gray-100 text-gray-500 hover:bg-green-50 hover:text-green-600"
                                            }`}
                                    >
                                        <Check /> JA
                                    </button>
                                    <button
                                        onClick={() => handleAnswer(q.id, "NO")}
                                        className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${currentVal === "NO"
                                            ? "bg-red-600 text-white shadow-lg scale-[1.02]"
                                            : "bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-600"
                                            }`}
                                    >
                                        <X /> NEIN
                                    </button>
                                    <button
                                        onClick={() => handleAnswer(q.id, "SKIP")}
                                        className={`w-16 py-3 rounded-xl font-bold flex items-center justify-center transition-all ${currentVal === "SKIP"
                                            ? "bg-gray-600 text-white"
                                            : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                                            }`}
                                    >
                                        <Minus />
                                    </button>
                                </div>

                                {currentVal === "NO" && (
                                    <div className="animate-in fade-in slide-in-from-top-2 pt-2 space-y-3">
                                        {/* Suggested Measures */}
                                        {q.suggestedMeasures && (
                                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm">
                                                <p className="font-bold text-amber-800 mb-2 flex items-center gap-2">
                                                    💡 Empfohlene Maßnahmen:
                                                </p>
                                                <div className="space-y-2">
                                                    {(() => {
                                                        try {
                                                            const suggestions = JSON.parse(q.suggestedMeasures);
                                                            return suggestions.map((s: any, idx: number) => (
                                                                <div key={idx} className="bg-white/50 p-2 rounded border border-amber-100/50">
                                                                    <p className="font-semibold text-amber-900">{s.title}</p>
                                                                    {s.description && <p className="text-amber-700/80 text-xs mt-0.5">{s.description}</p>}
                                                                    <button
                                                                        onClick={() => handleMeasure(q.id, s.title + (s.description ? `\n${s.description}` : ""))}
                                                                        className="text-xs text-blue-600 font-medium hover:underline mt-1 block"
                                                                    >
                                                                        + Übernehmen
                                                                    </button>
                                                                </div>
                                                            ));
                                                        } catch (e) {
                                                            return null;
                                                        }
                                                    })()}
                                                </div>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="md:col-span-2">
                                                <label className="text-sm font-bold text-red-600 mb-1 block">
                                                    Maßnahme / Abweichung definieren:
                                                </label>
                                                <textarea
                                                    className="w-full p-3 rounded-lg border border-red-200 bg-red-50/50 text-gray-900 focus:ring-2 focus:ring-red-200 focus:outline-none placeholder:text-gray-400"
                                                    placeholder="Was muss getan werden?"
                                                    rows={3}
                                                    value={measures[q.id] || ""}
                                                    onChange={(e) => handleMeasure(q.id, e.target.value)}
                                                />
                                            </div>

                                            <div>
                                                <label className="text-sm font-bold text-gray-600 mb-1 block">
                                                    Verantwortlich:
                                                </label>
                                                <input
                                                    type="text"
                                                    className="w-full p-3 rounded-lg border border-gray-200 bg-gray-50 text-gray-900 focus:ring-2 focus:ring-gray-200 focus:outline-none placeholder:text-gray-400"
                                                    placeholder="Name / Rolle"
                                                    value={responsible[q.id] || ""}
                                                    onChange={(e) => handleResponsible(q.id, e.target.value)}
                                                />
                                            </div>

                                            <div>
                                                <label className="text-sm font-bold text-gray-600 mb-1 block">
                                                    Status:
                                                </label>
                                                <select
                                                    className="w-full p-3 rounded-lg border border-gray-200 bg-gray-50 text-gray-900 focus:ring-2 focus:ring-gray-200 focus:outline-none"
                                                    value={status[q.id] || "OPEN"}
                                                    onChange={(e) => handleStatus(q.id, e.target.value)}
                                                >
                                                    <option value="OPEN">Offen</option>
                                                    <option value="IN_PROGRESS">In Bearbeitung</option>
                                                    <option value="DONE">Erledigt</option>
                                                </select>
                                            </div>
                                        </div>

                                        {/* Custom Score Adjustment */}
                                        <div className="mt-4 pt-4 border-t border-gray-100">
                                            <label className="text-sm font-bold text-gray-700 mb-1 block">
                                                Punkte vergeben (0 - {weight}):
                                            </label>
                                            <div className="flex items-center gap-4">
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max={weight}
                                                    step="1"
                                                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                                    value={answers[`${q.id}_score`] !== undefined ? parseInt(answers[`${q.id}_score`]) : 0}
                                                    onChange={(e) => handleCustomScore(q.id, parseInt(e.target.value))}
                                                />
                                                <span className="font-bold text-xl w-8 text-center">
                                                    {answers[`${q.id}_score`] !== undefined ? answers[`${q.id}_score`] : 0}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                Standardmäßig 0 bei "NEIN". Kann manuell erhöht werden.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </GlassCard>
                        );
                    })}
                </div>
            ))}

            {/* Finish Audit Bar */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-between items-center z-40 md:pl-64 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
                <div className="text-sm text-muted-foreground hidden md:block">
                    Alle Änderungen werden automatisch gespeichert.
                </div>
                <button
                    onClick={() => {
                        window.location.href = `/report/${audit.id}`;
                    }}
                    className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 shadow-lg w-full md:w-auto flex items-center justify-center gap-2 transition-all"
                >
                    Maßnahmenplan berechnen 🚀
                </button>
            </div>
        </div>
    );
}
