"use client";

import { Trash2 } from "lucide-react";
import { deleteAudit } from "@/app/actions/audits";
import { useTransition } from "react";

export function DeleteAuditButton({ id }: { id: string }) {
    const [isPending, startTransition] = useTransition();

    const handleDelete = async (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent navigation to the audit details
        e.stopPropagation();

        if (confirm("Möchtest du diese Checkliste wirklich unwiderruflich löschen?")) {
            startTransition(async () => {
                await deleteAudit(id);
            });
        }
    };

    return (
        <button
            onClick={handleDelete}
            disabled={isPending}
            className="p-2 hover:bg-red-100 rounded-full text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
            title="Löschen"
        >
            <Trash2 size={20} />
        </button>
    );
}
