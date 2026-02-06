import { Dealership } from "@prisma/client";

export function calculateDealershipSize(
    dealership: Pick<Dealership, "serviceAdvisors" | "assistants" | "mechanics" | "workshopLeaders">
): "S" | "M" | "L" {
    // Logic based on total staff (hypothetical, can be adjusted by user)
    // Example: S < 10, M < 30, L >= 30
    const totalStaff =
        dealership.serviceAdvisors +
        dealership.assistants +
        dealership.mechanics +
        dealership.workshopLeaders;

    if (totalStaff < 10) return "S";
    if (totalStaff < 30) return "M";
    return "L";
}

export function getDealershipSizeLabel(size: string) {
    const map: Record<string, string> = {
        S: "Schmal (S)",
        M: "Mittel (M)",
        L: "Groß (L)",
    };
    return map[size] || size;
}

export function getDealershipColor(size: string) {
    const map: Record<string, string> = {
        S: "bg-blue-100 text-blue-800 border-blue-200",
        M: "bg-purple-100 text-purple-800 border-purple-200",
        L: "bg-orange-100 text-orange-800 border-orange-200",
    };
    return map[size] || "bg-gray-100 text-gray-800";
}
