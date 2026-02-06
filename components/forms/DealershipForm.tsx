"use client";

import { useState, useEffect } from "react";
import { createDealership } from "@/app/actions/dealerships";
import { GlassCard } from "@/components/ui/GlassCard";
import { calculateDealershipSize, getDealershipSizeLabel } from "@/lib/dealership-logic";

export function DealershipForm() {
    const [staff, setStaff] = useState({
        serviceAdvisors: 0,
        assistants: 0,
        mechanics: 0,
        workshopLeaders: 0,
    });

    const [manualSize, setManualSize] = useState("AUTO");
    const calculatedSize = calculateDealershipSize(staff);

    const effectiveSize = manualSize === "AUTO" ? calculatedSize : manualSize;

    const handleStaffChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setStaff(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
    };

    return (
        <form action={createDealership} className="space-y-6 max-w-2xl mx-auto">
            <GlassCard className="p-8 space-y-6">
                <h2 className="text-xl font-bold border-b border-gray-100 pb-4">Stammdaten</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Name des Autohauses</label>
                        <input name="name" required className="w-full p-2 rounded border border-gray-200 bg-white/50" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Händlernummer</label>
                        <input name="dealerNumber" required className="w-full p-2 rounded border border-gray-200 bg-white/50" />
                    </div>
                    <div className="col-span-full space-y-2">
                        <label className="text-sm font-medium">Adresse</label>
                        <input name="address" className="w-full p-2 rounded border border-gray-200 bg-white/50" />
                    </div>
                </div>

                <h2 className="text-xl font-bold border-b border-gray-100 pb-4 pt-4">Personal & Größe</h2>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-medium">Serviceberater</label>
                        <input type="number" name="serviceAdvisors" min="0" value={staff.serviceAdvisors} onChange={handleStaffChange} className="w-full p-2 rounded border border-gray-200" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-medium">Assistenten</label>
                        <input type="number" name="assistants" min="0" value={staff.assistants} onChange={handleStaffChange} className="w-full p-2 rounded border border-gray-200" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-medium">Mechaniker</label>
                        <input type="number" name="mechanics" min="0" value={staff.mechanics} onChange={handleStaffChange} className="w-full p-2 rounded border border-gray-200" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-medium">Werkstattleiter</label>
                        <input type="number" name="workshopLeaders" min="0" value={staff.workshopLeaders} onChange={handleStaffChange} className="w-full p-2 rounded border border-gray-200" />
                    </div>
                </div>

                <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-semibold text-indigo-900">Berechnete Größe: {calculatedSize}</p>
                        <p className="text-xs text-indigo-700">Basierend auf {Object.values(staff).reduce((a, b) => a + b, 0)} Mitarbeitern</p>
                    </div>

                    <div className="flex items-center gap-2">
                        <label className="text-sm font-medium">Manuell:</label>
                        <select
                            name="manualSize"
                            value={manualSize}
                            onChange={(e) => setManualSize(e.target.value)}
                            className="p-2 rounded border border-indigo-200 text-sm"
                        >
                            <option value="AUTO">Automatisch ({calculatedSize})</option>
                            <option value="S">Schmal (S)</option>
                            <option value="M">Mittel (M)</option>
                            <option value="L">Groß (L)</option>
                        </select>
                    </div>
                </div>

                <div className="pt-6">
                    <button type="submit" className="w-full py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:brightness-110 transition-all">
                        Autohaus anlegen
                    </button>
                </div>
            </GlassCard>
        </form>
    );
}
