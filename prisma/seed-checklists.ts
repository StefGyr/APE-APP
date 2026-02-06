
import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";

const prisma = new PrismaClient();

async function main() {
    const directory = path.join(process.cwd(), "Checklisten");
    if (!fs.existsSync(directory)) {
        console.error(`Directory not found: ${directory}`);
        return;
    }

    const files = fs.readdirSync(directory).filter(f => f.endsWith(".csv"));
    console.log(`Found ${files.length} CSV files.`);

    for (const file of files) {
        console.log(`Processing file: ${file}`);
        const filePath = path.join(directory, file);

        let content = fs.readFileSync(filePath).toString('binary'); // Read as binary first to preserve bytes

        // Detect UTF-8 BOM
        if (content.startsWith("\xEF\xBB\xBF")) {
            console.log("  Info: Detected UTF-8 BOM");
            content = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
        } else {
            const rawBuffer = fs.readFileSync(filePath);

            // Check for valid UTF-8
            const utf8Decoder = new TextDecoder('utf-8', { fatal: true });
            try {
                content = utf8Decoder.decode(rawBuffer);
                // Double check for header in case decoding "succeeded" but produced garbage
                if (!content.includes("Frage;") && !content.includes("Frage,")) {
                    throw new Error("Header not found in UTF-8 decode");
                }
                console.log("  Info: Detected valid UTF-8");
            } catch (e) {
                console.log("  Info: Invalid UTF-8 suspected, falling back to Latin1 (ISO-8859-1)");
                const latin1Decoder = new TextDecoder('latin1');
                content = latin1Decoder.decode(rawBuffer);
            }
        }

        const records = parse(content, {
            delimiter: ";",
            columns: (header) => header.map((h: string) => h.trim().replace(/^\uFEFF/, '')), // Trim headers and strip BOM if missed
            skip_empty_lines: true,
            trim: true,
            relax_column_count: true
        }) as any[];

        if (records.length === 0) {
            console.log(`No records found in ${file}`);
            continue;
        }

        // Generate Template Title
        let templateTitle = file
            .replace(/\(Tabelle1\)/g, "")
            .replace(".csv", "")
            .replace(/_/g, " ")
            .trim();

        console.log(`Creating Template: "${templateTitle}"`);

        // Archive existing templates with same title
        await prisma.checklistTemplate.updateMany({
            where: { title: templateTitle, isActive: true },
            data: { isActive: false }
        });

        // Determine new version
        const lastVersion = await prisma.checklistTemplate.findFirst({
            where: { title: templateTitle },
            orderBy: { version: 'desc' },
            select: { version: true }
        });
        const newVersion = lastVersion ? lastVersion.version + 1 : 1;

        const template = await prisma.checklistTemplate.create({
            data: {
                title: templateTitle,
                version: newVersion,
                isActive: true
            }
        });

        // 1. Extract Categories (preserve order of appearance)
        const categoriesMap = new Map<string, string>(); // title -> id
        const uniqueCategories: string[] = [];

        for (const row of records) {
            const cat = row["Kategorie"]?.trim();
            if (cat && !uniqueCategories.includes(cat)) {
                uniqueCategories.push(cat);
            }
        }

        // Debug
        if (uniqueCategories.length === 0) {
            console.warn("  No categories found! Checking row inputs...");
            if (records.length > 0) console.log("  Sample Row Keys:", Object.keys(records[0]));
        }

        console.log(`Found ${uniqueCategories.length} categories.`);

        for (let i = 0; i < uniqueCategories.length; i++) {
            const title = uniqueCategories[i];
            const category = await prisma.category.create({
                data: {
                    title,
                    order: i,
                    templateId: template.id
                }
            });
            categoriesMap.set(title, category.id);
        }

        // 2. Process Questions
        let questionOrder = 0;
        for (const row of records) {
            const text = row["Frage"];
            if (!text) continue;

            const catTitle = row["Kategorie"]?.trim();
            const categoryId = categoriesMap.get(catTitle);

            if (!categoryId) {
                console.warn(`Skiping question "${text.substring(0, 20)}..." - No Category`);
                continue;
            }

            const scoreStr = row["Score (1-5)"];
            const score = parseInt(scoreStr) || 1;

            // Extract Measures
            // Headers are likely: "Maßnahme 1 (Titel)", "Maßnahme 1 (Beschreibung)", etc.
            // We need to find them robustly.
            const measures: any[] = [];
            const keys = Object.keys(row);

            for (let i = 1; i <= 3; i++) {
                // Find keys for this measure index
                const titleKey = keys.find(k => k.includes(`Maßnahme ${i}`) && k.includes("Titel"));
                const descKey = keys.find(k => k.includes(`Maßnahme ${i}`) && k.includes("Beschreibung"));
                const goalKey = keys.find(k => k.includes(`Maßnahme ${i}`) && k.includes("Ziel"));

                if (titleKey && row[titleKey]) {
                    measures.push({
                        title: row[titleKey],
                        description: row[descKey || ""] || "",
                        goal: row[goalKey || ""] || ""
                    });
                }
            }

            await prisma.question.create({
                data: {
                    text,
                    description: row["Beschreibung"] || null,
                    helpText: row["Bewertungshilfe"] || null,
                    categoryId,
                    weightS: score,
                    weightM: score,
                    weightL: score,
                    order: questionOrder++,
                    suggestedMeasures: measures.length > 0 ? JSON.stringify(measures) : null
                }
            });
        }
        console.log(`Imported ${questionOrder} questions for "${templateTitle}".`);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
