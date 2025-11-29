import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn("text-indigo-500", className)}
        >
            {/* Back Frame (Offset & Faded) */}
            <rect x="8" y="3" width="12" height="12" rx="2.5" className="opacity-40" />
            {/* Front Frame */}
            <rect x="4" y="7" width="12" height="12" rx="2.5" />
            {/* Play Button (Centered in Front Frame) */}
            <path d="M8.5 10.5l4.5 2.5-4.5 2.5v-5z" fill="currentColor" stroke="none" />
        </svg>
    )
}
