import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { AuditRunner } from "@/components/audit/AuditRunner";

export default async function AuditPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const audit = await db.audit.findUnique({
        where: { id },
        include: {
            answers: true,
        }
    });

    if (!audit) notFound();

    // Handle Dealership (either permanent or one-off)
    let dealership = null;

    if (audit.dealershipId) {
        dealership = await db.dealership.findUnique({ where: { id: audit.dealershipId } });
    } else {
        // Construct "Virtual" Dealership object from One-Off Data
        dealership = {
            id: "one-off",
            name: audit.dealershipName || "Unbekanntes Autohaus",
            calculatedSize: audit.cachedSize || "S",
            manualSize: null,
            // Include other fields if needed by AuditRunner, passing safe defaults
        };
    }

    const template = await db.checklistTemplate.findUnique({
        where: { id: audit.templateId },
        include: {
            categories: {
                orderBy: { order: "asc" },
                include: {
                    questions: { orderBy: { order: "asc" } }
                }
            }
        }
    });

    if (!template || !dealership) notFound();

    return (
        <div className="pb-10">
            <AuditRunner audit={audit} template={template} dealership={dealership} />
        </div>
    );
}
