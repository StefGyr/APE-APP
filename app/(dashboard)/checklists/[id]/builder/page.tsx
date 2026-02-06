import { db } from "@/lib/db";
import { ChecklistBuilder } from "@/components/checklist/ChecklistBuilder";
import { notFound } from "next/navigation";

export default async function BuilderPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const template = await db.checklistTemplate.findUnique({
        where: { id },
        include: {
            categories: {
                orderBy: { order: "asc" },
                include: {
                    questions: {
                        orderBy: { order: "asc" },
                    },
                },
            },
        },
    });

    if (!template) notFound();

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">{template.title}</h1>
                    <p className="text-muted-foreground">Version {template.version} • Editor Modus</p>
                </div>
            </div>

            <ChecklistBuilder template={template} />
        </div>
    );
}
