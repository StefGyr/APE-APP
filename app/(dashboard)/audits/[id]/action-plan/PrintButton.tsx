"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
    return (
        <button
            onClick={() => window.print()}
            className="fixed bottom-8 right-8 bg-indigo-600 text-white p-4 rounded-full shadow-xl hover:bg-indigo-700 transition-all print:hidden z-50 flex items-center gap-2"
        >
            <Printer /> PDF Drucken / Speichern
        </button>
    );
}
