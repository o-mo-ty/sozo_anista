import { ArrowRight, Check, Clock, ListTodo } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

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

// Mock tasks for each phase
const PHASE_TASKS: Record<number, { label: string; completed: boolean }[]> = {
    1: [
        { label: 'プロジェクト作成', completed: true },
        { label: 'クライアント招待', completed: true },
    ],
    2: [
        { label: 'ヒアリングシート記入', completed: false },
        { label: '参考資料のアップロード', completed: false },
    ],
    3: [
        { label: 'シナリオ案(3案)の生成', completed: false },
        { label: '案の選定・コメント', completed: false },
        { label: 'シナリオ決定', completed: false },
    ],
    4: [
        { label: '字コンテ自動生成', completed: false },
        { label: 'PM確認・修正', completed: false },
        { label: 'クライアント確認', completed: false },
    ],
    5: [
        { label: 'ビデオコンテ生成', completed: false },
        { label: 'クライアント確認', completed: false },
    ],
    6: [
        { label: '本番動画生成', completed: false },
        { label: '最終調整', completed: false },
    ],
    7: [
        { label: '最終確認', completed: false },
        { label: '納品完了', completed: false },
    ],
}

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
                    const tasks = PHASE_TASKS[step.id] || []
                    const completedCount = tasks.filter(t => t.completed).length

                    return (
                        <div key={step.id} className="relative flex flex-col items-center group">
                            <Popover>
                                <PopoverTrigger asChild>
                                    <button className="outline-none focus:ring-2 focus:ring-indigo-500 rounded-full">
                                        {/* Dot / Icon */}
                                        <div className={cn(
                                            "flex items-center justify-center rounded-full transition-all duration-300 border-[3px] cursor-pointer hover:scale-110",
                                            isCompleted
                                                ? "w-8 h-8 bg-indigo-600 border-indigo-600 text-white"
                                                : isCurrent
                                                    ? "w-8 h-8 bg-background border-indigo-600 text-indigo-600 shadow-md scale-110"
                                                    : "w-8 h-8 bg-background border-muted text-muted-foreground hover:border-indigo-300"
                                        )}>
                                            {isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
                                            {isCurrent && <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse" />}
                                            {isFuture && <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />}
                                        </div>
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent className="w-64 p-4" align="center" side="bottom">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between border-b pb-2">
                                            <h4 className="font-semibold text-sm flex items-center gap-2">
                                                <ListTodo className="w-4 h-4 text-indigo-500" />
                                                {step.label}
                                            </h4>
                                            <span className="text-xs text-muted-foreground">
                                                {completedCount}/{tasks.length}
                                            </span>
                                        </div>
                                        <div className="space-y-2">
                                            {tasks.map((task, i) => (
                                                <div key={i} className="flex items-start gap-2 text-sm">
                                                    <div className={cn(
                                                        "mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0",
                                                        task.completed
                                                            ? "bg-indigo-100 border-indigo-500 text-indigo-600"
                                                            : "border-muted-foreground/30"
                                                    )}>
                                                        {task.completed && <Check className="w-2.5 h-2.5" />}
                                                    </div>
                                                    <span className={cn(
                                                        task.completed ? "text-muted-foreground line-through decoration-muted-foreground/50" : "text-foreground"
                                                    )}>
                                                        {task.label}
                                                    </span>
                                                </div>
                                            ))}
                                            {tasks.length === 0 && (
                                                <p className="text-xs text-muted-foreground italic">タスクはありません</p>
                                            )}
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>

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
