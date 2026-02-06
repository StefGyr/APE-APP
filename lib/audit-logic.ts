import { Dealership, Question, Answer } from "@prisma/client";

export function getQuestionWeight(
    question: Pick<Question, "weightS" | "weightM" | "weightL">,
    dealershipSize: string // S, M, L
): number {
    if (dealershipSize === "S") return question.weightS;
    if (dealershipSize === "M") return question.weightM;
    if (dealershipSize === "L") return question.weightL;
    return 1; // Fallback
}

// Helper type for answer map: string value OR object { value: string, score?: number }
type AnswerMap = Record<string, string | { value: string; score?: number }>;

export function calculateAuditScore(
    answers: AnswerMap,
    questions: Question[],
    dealershipSize: string
) {
    let totalScore = 0;
    let maxScore = 0;

    // Track stats per category
    const categoryStats: Record<string, { total: number; max: number; percentage: number }> = {};

    questions.forEach(q => {
        const raw = answers[q.id];
        let val = "";
        let customScore = 0;

        // Handle string or object format
        if (typeof raw === "string") {
            val = raw;
        } else if (raw) {
            val = raw.value;
            customScore = raw.score || 0;
        }

        if (val === "SKIP" || !val) return;

        const weight = getQuestionWeight(q, dealershipSize);
        maxScore += weight;

        // Category tracking
        const catId = q.categoryId;
        if (!categoryStats[catId]) categoryStats[catId] = { total: 0, max: 0, percentage: 0 };
        categoryStats[catId].max += weight;

        if (val === "YES") {
            totalScore += weight;
            categoryStats[catId].total += weight;
        } else if (val === "NO") {
            // Add custom score if any
            totalScore += customScore;
            categoryStats[catId].total += customScore;
        }
    });

    Object.keys(categoryStats).forEach(cId => {
        const c = categoryStats[cId];
        c.percentage = c.max > 0 ? (c.total / c.max) * 100 : 0;
    });

    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
    return { totalScore, maxScore, percentage, categoryStats };
}
