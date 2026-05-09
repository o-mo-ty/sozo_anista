'use client'

import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { Check, ChevronRight } from 'lucide-react'

// Define the phases consistent with project logic
export const PROJECT_PHASES = [
    { id: 1, label: '立ち上げ', fullLabel: 'プロジェクト立ち上げ' },
    { id: 2, label: 'ヒアリング', fullLabel: 'ヒアリング' },
    { id: 3, label: 'シナリオ', fullLabel: 'シナリオ制作' },
    { id: 4, label: '字コンテ', fullLabel: '字コンテ制作' },
    { id: 5, label: '絵コンテ', fullLabel: '絵コンテ・キャラデザ' },
    { id: 6, label: '制作', fullLabel: 'ビデオ制作・編集' },
    { id: 7, label: '納品', fullLabel: '最終確認・納品' },
]

interface PhaseNavigationProps {
    currentPhase: number
    onPhaseSelect: (phaseId: number) => void
    highestReachedPhase: number
}

export function PhaseNavigation({
    currentPhase,
    onPhaseSelect,
    highestReachedPhase
}: PhaseNavigationProps) {
    return (
        <div className="w-full overflow-x-auto pb-2 scrollbar-hide">
            <div className="flex items-center min-w-max px-1">
                {PROJECT_PHASES.map((phase, index) => {
                    const isCompleted = phase.id < highestReachedPhase
                    const isActive = phase.id === currentPhase
                    const isReachable = phase.id <= highestReachedPhase

                    return (
                        <div key={phase.id} className="flex items-center">
                            {/* Connector Line */}
                            {index > 0 && (
                                <div
                                    className={cn(
                                        "w-8 h-0.5 mx-2 rounded-full transition-colors duration-300",
                                        phase.id <= highestReachedPhase ? "bg-primary/50" : "bg-muted"
                                    )}
                                />
                            )}

                            {/* Phase Pill */}
                            <button
                                onClick={() => isReachable && onPhaseSelect(phase.id)}
                                disabled={!isReachable}
                                className={cn(
                                    "relative group flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                    isActive
                                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 scale-105"
                                        : isReachable
                                            ? "bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground"
                                            : "bg-muted/50 text-muted-foreground/50 cursor-not-allowed"
                                )}
                            >
                                {isCompleted && !isActive ? (
                                    <Check className="w-4 h-4 text-primary" />
                                ) : (
                                    <span className={cn(
                                        "w-5 h-5 flex items-center justify-center rounded-full text-[10px] border",
                                        isActive ? "border-primary-foreground/30 bg-primary-foreground/10" : "border-foreground/10 bg-background/50"
                                    )}>
                                        {phase.id}
                                    </span>
                                )}

                                <span className="whitespace-nowrap">
                                    {isActive ? phase.fullLabel : phase.label}
                                </span>

                                {/* Selection Indicator */}
                                {isActive && (
                                    <motion.div
                                        layoutId="phase-indicator"
                                        className="absolute inset-0 rounded-full border-2 border-primary-foreground/20"
                                        transition={{ duration: 0.3 }}
                                    />
                                )}
                            </button>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
