"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { calculateDealershipSize } from "@/lib/dealership-logic";

export async function createDealership(formData: FormData) {
    const name = formData.get("name") as string;
    const dealerNumber = formData.get("dealerNumber") as string;
    const address = formData.get("address") as string;

    const serviceAdvisors = parseInt(formData.get("serviceAdvisors") as string || "0");
    const assistants = parseInt(formData.get("assistants") as string || "0");
    const mechanics = parseInt(formData.get("mechanics") as string || "0");
    const workshopLeaders = parseInt(formData.get("workshopLeaders") as string || "0");

    const manualSize = formData.get("manualSize") as string; // Could be "AUTO", or "S", "M", "L"

    const staffCounts = { serviceAdvisors, assistants, mechanics, workshopLeaders };
    const calculatedSize = calculateDealershipSize(staffCounts);

    await db.dealership.create({
        data: {
            name,
            dealerNumber,
            address,
            ...staffCounts,
            calculatedSize,
            manualSize: manualSize === "AUTO" ? null : manualSize,
        },
    });

    revalidatePath("/dealerships");
    redirect("/dealerships");
}
