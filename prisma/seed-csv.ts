
import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

// CSV Parser handling quoted fields and semicolons
function parseCSV(content: string, delimiter = ';'): string[][] {
    const lines: string[][] = [];
    let currentRow: string[] = [];
    let currentField = '';
    let insideQuotes = false;

    // Normalize line endings
    const text = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const nextChar = text[i + 1];

        if (char === '"') {
            if (insideQuotes && nextChar === '"') {
                // Escaped quote
                currentField += '"';
                i++;
            } else {
                // Toggle quote state
                insideQuotes = !insideQuotes;
            }
        } else if (char === delimiter && !insideQuotes) {
            // End of field
            currentRow.push(currentField);
            currentField = '';
        } else if (char === '\n' && !insideQuotes) {
            // End of row
            currentRow.push(currentField);
            if (currentRow.length > 1 || currentRow[0] !== '') { // Skip empty lines
                lines.push(currentRow);
            }
            currentRow = [];
            currentField = '';
        } else {
            currentField += char;
        }
    }

    // Add last row if exists
    if (currentField || currentRow.length > 0) {
        currentRow.push(currentField);
        lines.push(currentRow);
    }

    return lines;
}

async function main() {
    console.log('🌱 Starting CSV Import...')

    // Read file
    const filePath = path.join(process.cwd(), 'Lean, Green & Digital Werkstattprozess.csv');
    if (!fs.existsSync(filePath)) {
        console.error('❌ CSV file not found:', filePath);
        process.exit(1);
    }

    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const rows = parseCSV(fileContent, ';');

    if (rows.length < 2) {
        console.error('❌ CSV is empty or invalid');
        process.exit(1);
    }

    // Identify Headers (assuming fixed structure based on user input, but good to be safe)
    // Row 0: Frage;Beschreibung;Kategorie;Bewertungshilfe;Score (1-5);Maßnahme 1 (Titel)...
    const headers = rows[0];
    const dataRows = rows.slice(1);

    // Create Template
    const templateTitle = "Lean, Green & Digital Audit";

    // Check if template exists to avoid duplicates or update it
    let template = await prisma.checklistTemplate.findFirst({
        where: { title: templateTitle }
    });

    if (!template) {
        template = await prisma.checklistTemplate.create({
            data: {
                title: templateTitle,
                version: 1,
                isActive: true
            }
        });
        console.log(`✅ Created Template: ${template.title}`);
    } else {
        console.log(`ℹ️ Template exists: ${template.title} (ID: ${template.id})`);

        // Optional: Clear existing data for a clean import if requested
        // Clear existing data for a clean import
        const categories = await prisma.category.findMany({ where: { templateId: template.id } });
        for (const cat of categories) {
            const questions = await prisma.question.findMany({ where: { categoryId: cat.id } });
            for (const q of questions) {
                await prisma.answer.deleteMany({ where: { questionId: q.id } });
            }
            await prisma.question.deleteMany({ where: { categoryId: cat.id } });
        }
        await prisma.category.deleteMany({ where: { templateId: template.id } });
    }

    // Process Rows
    // Group by Category first
    const categoryMap = new Map<string, any[]>();

    for (const row of dataRows) {
        // Mapping based on index (0-based)
        // 0: Frage
        // 1: Beschreibung
        // 2: Kategorie
        // 3: Bewertungshilfe
        // 4: Score (1-5)
        // 5: Maßnahme 1 (Titel)
        // 6: M1 Desc
        // 7: M1 Ziel
        // 8: M2 Titel
        // 9: M2 Desc
        // 10: M2 Ziel
        // 11: M3 Titel
        // 12: M3 Desc
        // 13: M3 Ziel

        const categoryName = row[2]?.trim() || "Unkategorisiert";
        if (!categoryMap.has(categoryName)) {
            categoryMap.set(categoryName, []);
        }
        categoryMap.get(categoryName)?.push(row);
    }

    let questionCount = 0;

    // Iterate Categories
    let catOrder = 0;
    for (const [catName, catRows] of categoryMap) {
        catOrder++;

        // Find or Create Category
        // Note: In a real seed we might delete/recreate, here we upsert by title ideally, but ID is random.
        // We'll just create new ones linked to this template to be safe.
        // To prevent duplicates if running twice on same template, check first.
        let category = await prisma.category.findFirst({
            where: { title: catName, templateId: template.id }
        });

        if (!category) {
            category = await prisma.category.create({
                data: {
                    title: catName,
                    order: catOrder,
                    templateId: template.id
                }
            });
            console.log(`   📂 Created Category: ${catName}`);
        }

        // Process Questions in this Category
        let qOrder = 0;
        for (const row of catRows) {
            qOrder++;
            const text = row[0]?.trim();
            if (!text) continue;

            const description = row[1]?.trim();
            const helpHint = row[3]?.trim();
            const scoreStr = row[4]?.trim();
            const score = parseInt(scoreStr) || 1; // Default to 1 if missing

            // Combine help text
            let fullHelpText = description || "";
            if (helpHint) fullHelpText += `\n\n💡 Bewertungshilfe: ${helpHint}`;

            // Measures
            const measures = [];

            // Measure 1
            if (row[5]?.trim()) measures.push({ title: row[5].trim(), description: row[6]?.trim(), goal: row[7]?.trim() });
            // Measure 2
            if (row[8]?.trim()) measures.push({ title: row[8].trim(), description: row[9]?.trim(), goal: row[10]?.trim() });
            // Measure 3
            if (row[11]?.trim()) measures.push({ title: row[11].trim(), description: row[12]?.trim(), goal: row[13]?.trim() });

            // Create Question
            // Check existence
            const existingQ = await prisma.question.findFirst({
                where: { text: text, categoryId: category.id }
            });

            if (!existingQ) {
                await prisma.question.create({
                    data: {
                        text: text,
                        description: description,
                        helpText: helpHint,
                        categoryId: category.id,
                        order: qOrder,
                        weightS: score,
                        weightM: score,
                        weightL: score,
                        suggestedMeasures: measures.length > 0 ? JSON.stringify(measures) : null
                    }
                });
                questionCount++;
            }
        }
    }

    console.log(`✅ Import Completed! Imported ${questionCount} new questions.`);
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
