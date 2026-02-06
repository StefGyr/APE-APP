"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function addCategory(templateId: string, title: string) {
    const count = await db.category.count({ where: { templateId } });

    await db.category.create({
        data: {
            templateId,
            title,
            order: count, // Append to end
        },
    });

    revalidatePath(`/checklists/${templateId}/builder`);
}

export async function addQuestion(categoryId: string, text: string, templateId: string) {
    const count = await db.question.count({ where: { categoryId } });

    await db.question.create({
        data: {
            categoryId,
            text,
            order: count,
            weightS: 1,
            weightM: 1,
            weightL: 1,
        },
    });

    revalidatePath(`/checklists/${templateId}/builder`);
}

export async function updateQuestionWeights(
    questionId: string,
    weights: { s: number; m: number; l: number },
    templateId: string
) {
    await db.question.update({
        where: { id: questionId },
        data: {
            weightS: weights.s,
            weightM: weights.m,
            weightL: weights.l,
        },
    });

    revalidatePath(`/checklists/${templateId}/builder`);
}

export async function deleteQuestion(questionId: string, templateId: string) {
    await db.question.delete({ where: { id: questionId } });
    revalidatePath(`/checklists/${templateId}/builder`);
}

export type QuestionUpdateData = {
    text: string;
    description?: string;
    helpText?: string;
    categoryId: string;
    weightS: number;
    weightM: number;
    weightL: number;
    suggestedMeasures?: any[]; // Will be JSON stringified
};

export async function updateQuestionDetails(
    questionId: string,
    data: QuestionUpdateData,
    templateId: string
) {
    await db.question.update({
        where: { id: questionId },
        data: {
            text: data.text,
            description: data.description,
            helpText: data.helpText,
            categoryId: data.categoryId,
            weightS: data.weightS,
            weightM: data.weightM,
            weightL: data.weightL,
            suggestedMeasures: data.suggestedMeasures ? JSON.stringify(data.suggestedMeasures) : null,
        },
    });

    revalidatePath(`/checklists/${templateId}/builder`);
}
