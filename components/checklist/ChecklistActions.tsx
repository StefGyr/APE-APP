"use client";

import { useState } from "react";
import { toggleChecklistStatus, deleteChecklist } from "@/app/actions/checklists";
import { MoreVertical, Archive, Trash2, CheckCircle, RefreshCcw } from "lucide-react";

export function ChecklistActions({ id, isActive, title }: { id: string, isActive: boolean, title: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleToggle = async () => {
        setLoading(true);
        await toggleChecklistStatus(id, !isActive);
        setLoading(false);
        setIsOpen(false);
    };

    const handleDelete = async () => {
        if (confirm(`Möchtest du die Vorlage "${title}" wirklich löschen? Unwiderruflich!`)) {
            setLoading(true);
            const res = await deleteChecklist(id);
            if (!res?.success) {
                alert(res?.error || "Fehler beim Löschen");
            }
            setLoading(false);
            setIsOpen(false);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-1 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
            >
                <MoreVertical size={20} />
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-20 overflow-hidden py-1 animate-in fade-in zoom-in-95 duration-200">
                        <button
                            onClick={handleToggle}
                            disabled={loading}
                            className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700 font-medium"
                        >
                            {isActive ? (
                                <>
                                    <Archive size={16} className="text-orange-500" />
                                    Archivieren
                                </>
                            ) : (
                                <>
                                    <CheckCircle size={16} className="text-green-600" />
                                    Aktivieren
                                </>
                            )}
                        </button>
                        <button
                            onClick={handleDelete}
                            disabled={loading}
                            className="w-full text-left px-4 py-3 text-sm hover:bg-red-50 flex items-center gap-2 text-red-600 font-medium border-t border-gray-50"
                        >
                            <Trash2 size={16} />
                            Löschen
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
