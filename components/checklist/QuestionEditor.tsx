"use client";

import { useState } from "react";
import { QuestionUpdateData, updateQuestionDetails } from "@/app/actions/checklist-builder";
import { Save, X, Plus, Trash2 } from "lucide-react";

type Measure = {
    title: string;
    description: string;
    goal: string;
};

type Props = {
    question: any;
    templateId: string;
    categories: { id: string; title: string }[];
    onClose: () => void;
};

export function QuestionEditor({ question, templateId, categories, onClose }: Props) {
    const [formData, setFormData] = useState<QuestionUpdateData>({
        text: question.text,
        description: question.description || "",
        helpText: question.helpText || "",
        categoryId: question.categoryId,
        weightS: question.weightS,
        weightM: question.weightM,
        weightL: question.weightL,
        suggestedMeasures: question.suggestedMeasures ? JSON.parse(question.suggestedMeasures) : [],
    });

    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        setLoading(true);
        try {
            await updateQuestionDetails(question.id, formData, templateId);
            onClose();
        } catch (e) {
            console.error(e);
            alert("Fehler beim Speichern");
        } finally {
            setLoading(false);
        }
    };

    const addMeasure = () => {
        setFormData(prev => ({
            ...prev,
            suggestedMeasures: [...(prev.suggestedMeasures || []), { title: "", description: "", goal: "" }]
        }));
    };

    const updateMeasure = (index: number, field: keyof Measure, value: string) => {
        const newMeasures = [...(formData.suggestedMeasures || [])];
        newMeasures[index] = { ...newMeasures[index], [field]: value };
        setFormData(prev => ({ ...prev, suggestedMeasures: newMeasures }));
    };

    const removeMeasure = (index: number) => {
        const newMeasures = [...(formData.suggestedMeasures || [])];
        newMeasures.splice(index, 1);
        setFormData(prev => ({ ...prev, suggestedMeasures: newMeasures }));
    };

    return (
        <div className="bg-gray-50/50 p-6 rounded-xl border border-indigo-100 space-y-6 animate-in slide-in-from-top-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold uppercase text-gray-500">Frage</label>
                    <input
                        className="w-full p-2 rounded border border-gray-300 focus:border-primary outline-none"
                        value={formData.text}
                        onChange={(e) => setFormData(prev => ({ ...prev, text: e.target.value }))}
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold uppercase text-gray-500">Beschreibung (Optional)</label>
                    <textarea
                        className="w-full p-2 rounded border border-gray-300 focus:border-primary outline-none text-sm"
                        rows={2}
                        value={formData.description || ""}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-gray-500">Bewertungshilfe (Optional)</label>
                    <textarea
                        className="w-full p-2 rounded border border-gray-300 focus:border-primary outline-none text-sm"
                        rows={2}
                        value={formData.helpText || ""}
                        onChange={(e) => setFormData(prev => ({ ...prev, helpText: e.target.value }))}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-gray-500">Kategorie</label>
                    <select
                        className="w-full p-2 rounded border border-gray-300 focus:border-primary outline-none bg-white"
                        value={formData.categoryId}
                        onChange={(e) => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
                    >
                        {categories.map(c => (
                            <option key={c.id} value={c.id}>{c.title}</option>
                        ))}
                    </select>

                    <div className="pt-2">
                        <label className="text-xs font-bold uppercase text-gray-500 block mb-1">Gewichtung (S / M / L)</label>
                        <div className="flex gap-2">
                            <input
                                type="number"
                                className="w-full p-2 rounded border border-gray-300 text-center"
                                value={formData.weightS}
                                onChange={(e) => setFormData(prev => ({ ...prev, weightS: parseInt(e.target.value) || 0 }))}
                            />
                            <input
                                type="number"
                                className="w-full p-2 rounded border border-gray-300 text-center"
                                value={formData.weightM}
                                onChange={(e) => setFormData(prev => ({ ...prev, weightM: parseInt(e.target.value) || 0 }))}
                            />
                            <input
                                type="number"
                                className="w-full p-2 rounded border border-gray-300 text-center"
                                value={formData.weightL}
                                onChange={(e) => setFormData(prev => ({ ...prev, weightL: parseInt(e.target.value) || 0 }))}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Measures */}
            <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-sm text-gray-700">Vorgeschlagene Maßnahmen</h4>
                    <button
                        onClick={addMeasure}
                        type="button"
                        className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded hover:bg-indigo-100 flex items-center gap-1"
                    >
                        <Plus size={14} /> Maßnahme
                    </button>
                </div>

                <div className="space-y-4">
                    {formData.suggestedMeasures?.map((measure: Measure, idx: number) => (
                        <div key={idx} className="bg-white p-3 rounded border border-gray-200 relative group">
                            <button
                                onClick={() => removeMeasure(idx)}
                                className="absolute top-2 right-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <Trash2 size={14} />
                            </button>
                            <div className="grid gap-2">
                                <input
                                    placeholder="Titel der Maßnahme"
                                    className="font-semibold text-sm border-b border-transparent focus:border-indigo-200 outline-none"
                                    value={measure.title}
                                    onChange={(e) => updateMeasure(idx, "title", e.target.value)}
                                />
                                <div className="grid grid-cols-2 gap-2">
                                    <textarea
                                        placeholder="Beschreibung..."
                                        className="text-xs p-1 bg-gray-50 rounded resize-none focus:bg-white focus:ring-1 ring-indigo-100 outline-none"
                                        rows={2}
                                        value={measure.description}
                                        onChange={(e) => updateMeasure(idx, "description", e.target.value)}
                                    />
                                    <textarea
                                        placeholder="Ziel..."
                                        className="text-xs p-1 bg-gray-50 rounded resize-none focus:bg-white focus:ring-1 ring-indigo-100 outline-none"
                                        rows={2}
                                        value={measure.goal}
                                        onChange={(e) => updateMeasure(idx, "goal", e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                    {(!formData.suggestedMeasures || formData.suggestedMeasures.length === 0) && (
                        <p className="text-xs text-muted-foreground text-center py-2 italic">Keine Maßnahmen hinterlegt.</p>
                    )}
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-gray-200">
                <button
                    onClick={onClose}
                    className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded"
                    disabled={loading}
                >
                    Abbrechen
                </button>
                <button
                    onClick={handleSave}
                    className="px-4 py-2 text-sm bg-primary text-white hover:bg-primary/90 rounded flex items-center gap-2"
                    disabled={loading}
                >
                    <Save size={16} />
                    {loading ? "Speichert..." : "Speichern"}
                </button>
            </div>
        </div>
    );
}
