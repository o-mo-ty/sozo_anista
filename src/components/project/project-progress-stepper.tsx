import { ArrowRight, Check, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProjectProgressStepperProps {
    currentPhase: number
}

export const STEPS = [
    { id: 1, label: '開始', date: '11/24' },
    { id: 2, label: 'ヒアリング', date: '11/25' },
    { id: 3, label: 'シナリオ', date: '11/28' },
    { id: 4, label: '字コンテ', date: '11/30' },
    { id: 5, label: 'ビデオコンテ', date: '12/03' },
    { id: 6, label: '制作', date: '12/08' },
    { id: 7, label: '納品', date: '12/10' },
]

export function ProjectProgressStepper({ currentPhase }: ProjectProgressStepperProps) {
    // Mock "today" for demonstration
    const today = '11/26'

    return (
        <div className="w-full">
            <div className="relative flex items-center justify-between w-full">
                {/* Connecting Line - Background */}
                <div className="absolute top-[14px] left-0 w-full h-[2px] bg-muted -z-10" />

                {/* Connecting Line - Progress (Dynamic width based on current phase) */}
                <div
                    className="absolute top-[14px] left-0 h-[2px] bg-indigo-600 -z-10 transition-all duration-500 ease-in-out"
                    style={{
                        width: `${Math.max(0, Math.min(100, ((currentPhase - 1) / (STEPS.length - 1)) * 100))}%`
                    }}
                />

                {STEPS.map((step, index) => {
                    const isCompleted = step.id < currentPhase
                    const isCurrent = step.id === currentPhase
                    const isFuture = step.id > currentPhase

                    return (
                        <div key={step.id} className="relative flex flex-col items-center group">
                            {/* Dot / Icon */}
                            <div className={cn(
                                "flex items-center justify-center rounded-full transition-all duration-300 border-[3px]",
                                isCompleted
                                    ? "w-8 h-8 bg-indigo-600 border-indigo-600 text-white"
                                    : isCurrent
                                        ? "w-8 h-8 bg-background border-indigo-600 text-indigo-600 shadow-md scale-110"
                                        : "w-8 h-8 bg-background border-muted text-muted-foreground"
                            )}>
                                {isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
                                {isCurrent && <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse" />}
                                {isFuture && <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />}
                            </div>

                            {/* Label */}
                            <div className={cn(
                                "mt-3 text-sm transition-colors duration-300 text-center",
                                isCurrent ? "font-bold text-foreground" : "font-medium text-muted-foreground"
                            )}>
                                {step.label}
                            </div>

                            {/* Date */}
                            <div className={cn(
                                "mt-1 text-[10px] font-mono",
                                isCurrent ? "text-indigo-600 font-bold" : "text-muted-foreground/60"
                            )}>
                                {step.date}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
