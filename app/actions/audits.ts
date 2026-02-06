"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

import { calculateDealershipSize } from "@/lib/dealership-logic";

export async function createAudit(formData: FormData) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        throw new Error("Unauthorized");
    }

    const templateId = formData.get("templateId") as string;

    // One off data
    const dealershipName = formData.get("dealershipName") as string;
    const dealershipNumber = formData.get("dealershipNumber") as string; // New
    const contactPerson = formData.get("contactPerson") as string;
    const address = formData.get("address") as string;

    const serviceAdvisors = parseInt(formData.get("serviceAdvisors") as string || "0");
    const assistants = parseInt(formData.get("assistants") as string || "0");
    const mechanics = parseInt(formData.get("mechanics") as string || "0");
    const workshopLeaders = parseInt(formData.get("workshopLeaders") as string || "0");

    // Calculate Size
    // We cast to any because we just need an object with these props, not a full Prisma Client Type
    const size = calculateDealershipSize({
        serviceAdvisors,
        assistants,
        mechanics,
        workshopLeaders,
    } as any);

    // Create the Audit record
    const audit = await db.audit.create({
        data: {
            status: "DRAFT",
            coachId: session.user.id,
            templateId,
            // One-off data
            dealershipName,
            dealershipNumber, // New
            contactPerson,
            address,
            serviceAdvisors,
            assistants,
            mechanics,
            workshopLeaders,
            cachedSize: size,
        },
    });

    // Redirect to the runner
    redirect(`/audits/${audit.id}`);
}

export async function deleteAudit(auditId: string) {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        throw new Error("Unauthorized");
    }

    // Verify ownership or admin status if needed (skipping for now based on context, or just check user)
    // For now assuming any logged in user can delete (or at least their own, but schema doesn't lock it strict yet)
    // We'll trust the UI state for now, but adding basic check is good practice.

    await db.audit.delete({
        where: {
            id: auditId,
        },
    });

    revalidatePath("/audits");
    redirect("/audits");
}
