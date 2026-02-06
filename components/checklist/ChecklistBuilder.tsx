"use client";

import { useState } from "react";
import { addCategory, addQuestion, deleteQuestion } from "@/app/actions/checklist-builder";
import { GlassCard } from "@/components/ui/GlassCard";
import { Plus, Trash2, GripVertical, Edit2 } from "lucide-react";
import { QuestionEditor } from "./QuestionEditor";

type TemplateData = {
    id: string;
    categories: {
        id: string;
        title: string;
        questions: {
            id: string;
            text: string;
            description?: string | null;
            helpText?: string | null;
            weightS: number;
            weightM: number;
            weightL: number;
            categoryId: string;
            suggestedMeasures?: string | null;
        }[];
    }[];
};

export function ChecklistBuilder({ template }: { template: TemplateData }) {
    const [newCat, setNewCat] = useState("");
    const [newQuestion, setNewQuestion] = useState<{ [key: string]: string }>({});
    const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

    // Flatten categories for the dropdown in editor
    const allCategories = template.categories.map(c => ({ id: c.id, title: c.title }));

    return (
        <div className="space-y-8 max-w-4xl mx-auto pb-20">
            {template.categories.map((category) => (
                <div key={category.id} className="space-y-4">
                    <div className="flex items-center gap-2 border-b border-indigo-100 pb-2">
                        <h2 className="text-xl font-bold text-indigo-900">{category.title}</h2>
                    </div>

                    <div className="grid gap-4">
                        {category.questions.map((question) => (
                            <div key={question.id}>
                                {editingQuestionId === question.id ? (
                                    <QuestionEditor
                                        question={question}
                                        templateId={template.id}
                                        categories={allCategories}
                                        onClose={() => setEditingQuestionId(null)}
                                    />
                                ) : (
                                    <GlassCard className="p-4 flex flex-col md:flex-row gap-4 items-start md:items-center group">
                                        <GripVertical className="text-gray-300 cursor-move hidden md:block" size={16} />
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <p className="font-medium text-foreground">{question.text}</p>
                                                {question.description && (
                                                    <span className="text-xs bg-gray-100 text-gray-500 px-1.5 rounded" title={question.description}>i</span>
                                                )}
                                                {question.suggestedMeasures && (
                                                    <span className="text-xs bg-blue-50 text-blue-600 px-1.5 rounded" title="Mit Maßnahmen">M</span>
                                                )}
                                            </div>

                                            <div className="mt-1 flex gap-3 text-xs text-muted-foreground items-center">
                                                <span className="bg-blue-50 text-blue-700 px-1.5 rounded">S: {question.weightS}</span>
                                                <span className="bg-purple-50 text-purple-700 px-1.5 rounded">M: {question.weightM}</span>
                                                <span className="bg-orange-50 text-orange-700 px-1.5 rounded">L: {question.weightL}</span>

                                                <button
                                                    onClick={() => setEditingQuestionId(question.id)}
                                                    className="flex items-center gap-1 text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 px-2 py-1 rounded transition-colors"
                                                >
                                                    <Edit2 size={12} /> Bearbeiten
                                                </button>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => deleteQuestion(question.id, template.id)}
                                            className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </GlassCard>
                                )}
                            </div>
                        ))}

                        {/* Add Question Row */}
                        <div className="flex gap-2 items-center px-4 py-2 bg-white/30 rounded-lg border border-dashed border-gray-300">
                            <input
                                className="flex-1 bg-transparent border-none focus:outline-none text-sm"
                                placeholder="Neue Frage hinzufügen..."
                                value={newQuestion[category.id] || ""}
                                onChange={(e) => setNewQuestion(prev => ({ ...prev, [category.id]: e.target.value }))}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && newQuestion[category.id]) {
                                        addQuestion(category.id, newQuestion[category.id], template.id);
                                        setNewQuestion(prev => ({ ...prev, [category.id]: "" }));
                                    }
                                }}
                            />
                            <button
                                onClick={() => {
                                    if (newQuestion[category.id]) {
                                        addQuestion(category.id, newQuestion[category.id], template.id);
                                        setNewQuestion(prev => ({ ...prev, [category.id]: "" }));
                                    }
                                }}
                                className="bg-indigo-50 text-indigo-600 p-1 rounded hover:bg-indigo-100"
                            >
                                <Plus size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            ))}

            {/* Add Category Section */}
            <div className="mt-8 pt-8 border-t border-gray-200">
                <div className="max-w-md">
                    <h3 className="font-bold mb-2">Neue Kategorie</h3>
                    <div className="flex gap-2">
                        <input
                            className="flex-1 p-2 rounded border border-gray-300"
                            placeholder="Titel der Kategorie..."
                            value={newCat}
                            onChange={(e) => setNewCat(e.target.value)}
                        />
                        <button
                            onClick={() => {
                                if (newCat) {
                                    addCategory(template.id, newCat);
                                    setNewCat("");
                                }
                            }}
                            className="bg-primary text-white px-4 rounded font-medium"
                        >
                            Hinzufügen
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
