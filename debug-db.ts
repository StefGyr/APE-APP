import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const templates = await prisma.checklistTemplate.findMany({
        where: { title: { contains: "Mehr rausholen" } },
        include: {
            questions: { take: 5 }
        },
        orderBy: { createdAt: 'desc' },
        take: 2
    });

    console.log("Found templates:", templates.length);

    for (const t of templates) {
        console.log(`\nTemplate: "${t.title}" (v${t.version}) - IsActive: ${t.isActive}`);
        for (const q of t.questions) {
            console.log(`  Question: ${q.text}`);
            if (q.description) console.log(`  Desc: ${q.description}`);
        }
    }
}

main();
