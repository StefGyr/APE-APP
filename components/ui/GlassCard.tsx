import React from "react";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    className?: string;
    intensity?: "low" | "medium" | "high";
}

export function GlassCard({
    children,
    className = "",
    intensity = "medium",
    ...props
}: GlassCardProps) {
    const intensityClass = {
        low: "glass-panel--low",
        medium: "", // Default base class
        high: "glass-panel--high",
    }[intensity];

    return (
        <div
            className={`glass-panel ${intensityClass} rounded-2xl p-6 ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}
