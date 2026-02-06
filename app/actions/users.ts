"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createUser(formData: FormData) {
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const role = formData.get("role") as string; // ADMIN / COACH

    await db.user.create({
        data: {
            name,
            email,
            role: role || "COACH",
        },
    });

    revalidatePath("/users");
    redirect("/users");
}

export async function deleteUser(userId: string) {
    if (!userId) return;
    await db.user.delete({ where: { id: userId } });
    revalidatePath("/users");
}
