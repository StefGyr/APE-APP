"use server";

import { db } from "@/lib/db";

export async function syncAuditData(
    auditId: string,
    answers: Record<string, string>,
    measures: Record<string, string>,
    responsible: Record<string, string> = {},
    status: Record<string, string> = {},
    dealershipNumber?: string // New
) {
    // Separate actual answers from score entries
    const questionAnswers: Record<string, string> = {};
    const questionScores: Record<string, number> = {};

    Object.entries(answers).forEach(([key, val]) => {
        if (key.endsWith("_score")) {
            const qId = key.replace("_score", "");
            questionScores[qId] = parseInt(val) || 0;
        } else {
            questionAnswers[key] = val;
        }
    });

    const answerPromises = Object.entries(questionAnswers).map(async ([qId, val]) => {
        const measure = measures[qId];
        const resp = responsible[qId];
        const stat = status[qId];
        const score = questionScores[qId]; // Get custom score if it exists

        // Check if answer exists
        const existing = await db.answer.findFirst({
            where: { auditId, questionId: qId }
        });

        const data: any = {
            value: val,
            measure
        };

        if (resp !== undefined) data.responsible = resp;
        if (stat !== undefined) data.status = stat;

        // Only update score if it exists in the sync payload
        if (score !== undefined) {
            data.score = score;
        }

        if (existing) {
            await db.answer.update({
                where: { id: existing.id },
                data
            });
        } else {
            await db.answer.create({
                data: {
                    auditId,
                    questionId: qId,
                    ...data,
                    score: score || 0 // Default for new
                }
            });
        }
    });

    await Promise.all(answerPromises);

    // Update audit timestamp
    await db.audit.update({
        where: { id: auditId },
        data: {
            status: "IN_PROGRESS",
            ...(dealershipNumber && { dealershipNumber })
        }
    });

    return { success: true };
}
