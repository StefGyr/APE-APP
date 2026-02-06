import type { Metadata } from "next";

import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "Audit Report",
    description: "Professional Audit Report Export",
};

export default function ReportLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className={`${inter.className} min-h-screen bg-gray-100 print:bg-white`}>
            {children}
        </div>
    );
}
