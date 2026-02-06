import { DealershipForm } from "@/components/forms/DealershipForm";

export default function NewDealershipPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Neues Autohaus</h1>
                    <p className="text-muted-foreground">Erfassen Sie die Stammdaten und Personalstruktur.</p>
                </div>
            </div>

            <DealershipForm />
        </div>
    );
}
