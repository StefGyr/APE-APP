"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createChecklistTemplate(formData: FormData) {
    const title = formData.get("title") as string;

    const template = await db.checklistTemplate.create({
        data: {
            title,
            version: 1,
            isActive: true,
        },
    });

    revalidatePath("/checklists");
    redirect(`/checklists/${template.id}/builder`);
}

export async function toggleChecklistStatus(id: string, isActive: boolean) {
    await db.checklistTemplate.update({
        where: { id },
        data: { isActive },
    });
    revalidatePath("/checklists");
}

export async function deleteChecklist(id: string) {
    try {
        await db.checklistTemplate.delete({
            where: { id },
        });
        revalidatePath("/checklists");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete template:", error);
        return { success: false, error: "Checkliste kann nicht gelöscht werden (evtl. in Nutzung)." };
    }
}
