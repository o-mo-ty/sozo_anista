import { ArrowRight, Check, Clock, ListTodo, ChevronDown, ChevronUp, Flag, ClipboardList } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { useState } from 'react'
import { Progress } from "@/components/ui/progress"

interface ProjectProgressStepperProps {
    currentPhase: number
}

export const STEPS = [
    { id: 1, label: '開始', date: '11/24' },
    { id: 2, label: 'ヒアリング', date: '11/25' },
    { id: 3, label: 'シナリオ', date: '11/28' },
    { id: 4, label: '字コンテ', date: '11/30' },
    { id: 5, label: '絵コンテ&キャラクターデザイン', date: '12/03' },
    { id: 6, label: 'ビデオラフ制作', date: '12/08' },
    { id: 7, label: '納品', date: '12/10' },
]

// Mock tasks for each phase
const INITIAL_PHASE_TASKS: Record<number, { label: string; completed: boolean; owner: 'client' | 'production' }[]> = {
    1: [
        { label: 'プロジェクト作成', completed: true, owner: 'production' },
    ],
    2: [
        { label: 'オーダーシート記入', completed: false, owner: 'client' },
        { label: 'ヒアリングシート記入', completed: false, owner: 'client' },
    ],
    3: [
        { label: 'GPTSでシナリオ３つを記入', completed: false, owner: 'production' },
        { label: 'シナリオ3つから選択してその他の希望を確認', completed: false, owner: 'client' },
    ],
    4: [
        { label: '字コンテのベースをGPTで自動作成', completed: false, owner: 'production' },
        { label: '字コンテの修正', completed: false, owner: 'production' },
        { label: '字コンテの確認', completed: false, owner: 'client' },
    ],
    5: [
        { label: '字コンテをベースに絵コンテを作成', completed: false, owner: 'production' },
        { label: 'キャラクターデザインを作成', completed: false, owner: 'production' },
        { label: '字コンテとキャラクターデザインを確認', completed: false, owner: 'client' },
    ],
    6: [
        { label: 'frame.io でラフビデオの制作', completed: false, owner: 'production' },
        { label: 'ラフビデオの確認', completed: false, owner: 'client' },
    ],
    7: [
        { label: '最終確認', completed: false, owner: 'client' },
        { label: '納品完了', completed: false, owner: 'production' },
    ],
}

export function ProjectProgressStepper({ currentPhase }: ProjectProgressStepperProps) {
    // Mock "today" for demonstration
    const today = '11/26'

    // State for managing tasks
    const [tasksState, setTasksState] = useState(INITIAL_PHASE_TASKS)

    // Handler to toggle task completion
    const toggleTask = (phaseId: number, index: number) => {
        setTasksState(prev => {
            const newTasks = { ...prev }
            if (newTasks[phaseId]) {
                const phaseTasks = [...newTasks[phaseId]]
                phaseTasks[index] = {
                    ...phaseTasks[index],
                    completed: !phaseTasks[index].completed
                }
                newTasks[phaseId] = phaseTasks
            }
            return newTasks
        })
    }

    // State for new task input
    const [newTaskLabel, setNewTaskLabel] = useState('')
    const [newTaskOwner, setNewTaskOwner] = useState<'client' | 'production'>('production')

    // Handler to add new task
    const addTask = () => {
        if (!newTaskLabel.trim()) return

        setTasksState(prev => {
            const newTasks = { ...prev }
            const currentPhaseTasks = newTasks[currentPhase] || []
            newTasks[currentPhase] = [
                ...currentPhaseTasks,
                {
                    label: newTaskLabel,
                    completed: false,
                    owner: newTaskOwner
                }
            ]
            return newTasks
        })
        setNewTaskLabel('')
    }

    const currentTasks = tasksState[currentPhase] || []
    const currentStep = STEPS.find(s => s.id === currentPhase)
    const completedCount = currentTasks.filter(t => t.completed).length
    const progress = currentTasks.length > 0 ? (completedCount / currentTasks.length) * 100 : 0

    return (
        <div className="w-full space-y-8 pt-8">
            {/* Stepper Container - Labels now on TOP */}
            <div className="relative flex items-center justify-between w-full px-4">
                {/* Connecting Line - Background */}
                <div className="absolute top-[14px] left-0 w-full h-[2px] bg-slate-800 -z-10" />

                {/* Connecting Line - Progress */}
                <div
                    className="absolute top-[14px] left-0 h-[2px] bg-indigo-500 -z-10 transition-all duration-500 ease-in-out"
                    style={{
                        width: `${Math.max(0, Math.min(100, ((currentPhase - 1) / (STEPS.length - 1)) * 100))}% `
                    }}
                />

                {STEPS.map((step, index) => {
                    const isCompleted = step.id < currentPhase
                    const isCurrent = step.id === currentPhase
                    const isFuture = step.id > currentPhase
                    const tasks = tasksState[step.id] || []
                    const stepCompletedCount = tasks.filter(t => t.completed).length

                    return (
                        <div key={step.id} className="relative flex flex-col items-center group">
                            {/* Label - Moved to TOP */}
                            <div className={cn(
                                "absolute bottom-10 flex flex-col items-center whitespace-nowrap transition-all duration-300",
                                isCurrent ? "text-indigo-400 font-bold" : "text-slate-500 font-medium"
                            )}>
                                <span className="text-xs">{step.label}</span>
                                <span className={cn("text-[10px] mt-0.5 font-normal", isCurrent ? "text-indigo-400/80" : "opacity-0 group-hover:opacity-70 transition-opacity")}>{step.date}</span>
                            </div>

                            <Popover>
                                <PopoverTrigger asChild>
                                    <button className="outline-none focus:ring-2 focus:ring-indigo-500/50 rounded-full bg-slate-950 z-10 transition-transform duration-300">
                                        {/* Dot / Icon */}
                                        <div className={cn(
                                            "flex items-center justify-center rounded-full border-[2px] cursor-pointer w-8 h-8",
                                            isCompleted
                                                ? "bg-indigo-600 border-indigo-600 text-white"
                                                : isCurrent
                                                    ? "bg-slate-950 border-indigo-500 text-indigo-400"
                                                    : "bg-slate-950 border-slate-700 text-slate-600 hover:border-slate-500"
                                        )}>
                                            {isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
                                            {isCurrent && <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />}
                                            {isFuture && <div className="w-2 h-2 rounded-full bg-slate-800" />}
                                        </div>
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent className="w-64 p-4 bg-slate-900 border-slate-700 text-slate-200" align="center" side="top">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                                            <h4 className="font-semibold text-sm flex items-center gap-2 text-slate-100">
                                                <ListTodo className="w-4 h-4 text-indigo-400" />
                                                {step.label}
                                            </h4>
                                            <span className="text-xs text-slate-400">
                                                {stepCompletedCount}/{tasks.length}
                                            </span>
                                        </div>
                                        <div className="space-y-2">
                                            {tasks.map((task, i) => (
                                                <div key={i} className="flex items-start gap-2 text-sm">
                                                    <div className={cn(
                                                        "mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0",
                                                        task.completed
                                                            ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-400"
                                                            : "border-slate-700 bg-slate-800/50"
                                                    )}>
                                                        {task.completed && <Check className="w-2.5 h-2.5" />}
                                                    </div>
                                                    <span className={cn(
                                                        task.completed ? "text-slate-500 line-through" : "text-slate-300"
                                                    )}>
                                                        {task.label}
                                                    </span>
                                                </div>
                                            ))}
                                            {tasks.length === 0 && (
                                                <p className="text-xs text-slate-500 italic">タスクはありません</p>
                                            )}
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>

                            {/* Connector Line for Current Step */}
                            {isCurrent && (
                                <div className="absolute top-8 left-1/2 -translate-x-1/2 w-[2px] h-12 bg-indigo-500 -z-20" />
                            )}
                        </div>
                    )
                })}
            </div>

            {/* Connected Mission Card - "Current Tasks" */}
            {currentStep && (
                <div className="relative pt-4">
                    {/* Hero Card - Simple, Readable, Focused */}
                    <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden relative">

                        {/* Header Section - BIG FOCUS */}
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-3 border-b border-slate-800 bg-slate-900/50 gap-2">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-600 text-white shadow-lg shadow-indigo-900/20">
                                    <ClipboardList className="w-5 h-5" />
                                </div>
                                <div>
                                    <div className="text-xs font-medium text-slate-400 flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                                        現在のフェーズ
                                    </div>
                                    <h3 className="font-bold text-xl text-white tracking-tight">
                                        {currentStep.label}
                                    </h3>
                                    <p className="text-slate-400 flex items-center gap-2 text-xs">
                                        <Clock className="w-3 h-3" />
                                        完了予定日: <span className="text-slate-200 font-medium">{currentStep.date}</span>
                                    </p>
                                </div>
                            </div>

                            {/* Progress Section - Clean & Readable */}
                            <div className="w-full md:w-64 bg-slate-950/50 p-2 rounded-lg border border-slate-800/50">
                                <div className="flex justify-between items-end mb-1">
                                    <span className="text-xs font-medium text-slate-400">進捗率</span>
                                    <div className="text-right">
                                        <span className="text-lg font-bold text-indigo-400">{Math.round(progress)}</span>
                                        <span className="text-xs text-slate-500 font-medium ml-1">%</span>
                                    </div>
                                </div>
                                <Progress value={progress} className="h-1.5 bg-slate-800" indicatorClassName="bg-indigo-500" />
                                <p className="text-[10px] text-slate-500 mt-1 text-right">
                                    残り {currentTasks.length - completedCount} タスク
                                </p>
                            </div>
                        </div>

                        {/* Task List Section - Large Text */}
                        <div className="p-6 bg-slate-950/30">
                            <div className="flex flex-col gap-3">
                                {currentTasks.map((task, i) => (
                                    <label
                                        key={i}
                                        onClick={() => toggleTask(currentPhase, i)}
                                        className={cn(
                                            "flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer group/item",
                                            task.completed
                                                ? "bg-slate-900 border-slate-800/50 opacity-50"
                                                : "bg-slate-800/40 border-slate-700/50 hover:border-indigo-500/50 hover:bg-slate-800 hover:shadow-md"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-6 h-6 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                                            task.completed
                                                ? "bg-indigo-600 border-indigo-600 text-white"
                                                : "bg-transparent border-slate-500 group-hover/item:border-indigo-500 group-hover/item:text-indigo-400"
                                        )}>
                                            {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
                                        </div>
                                        <span className={cn(
                                            "text-base font-medium transition-colors flex-1",
                                            task.completed ? "text-slate-500 line-through" : "text-slate-200 group-hover/item:text-white"
                                        )}>
                                            {task.label}
                                        </span>
                                        {task.owner === 'client' && (
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 whitespace-nowrap">
                                                クライアント様
                                            </span>
                                        )}
                                        {task.owner === 'production' && (
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 whitespace-nowrap">
                                                制作チーム
                                            </span>
                                        )}
                                    </label>
                                ))}

                                {/* Add New Task Input */}
                                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-800/50 mt-2">
                                    <input
                                        type="text"
                                        placeholder="新しいタスクを追加..."
                                        value={newTaskLabel}
                                        onChange={(e) => setNewTaskLabel(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && addTask()}
                                        className="flex-1 bg-slate-900/50 border border-slate-700/50 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 placeholder:text-slate-600"
                                    />
                                    <div className="flex gap-2">
                                        <select
                                            value={newTaskOwner}
                                            onChange={(e) => setNewTaskOwner(e.target.value as 'client' | 'production')}
                                            className="bg-slate-900/50 border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                        >
                                            <option value="production">制作チーム</option>
                                            <option value="client">クライアント様</option>
                                        </select>
                                        <button
                                            onClick={addTask}
                                            disabled={!newTaskLabel.trim()}
                                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                                        >
                                            追加
                                        </button>
                                    </div>
                                </div>
                                {currentTasks.length === 0 && (
                                    <div className="py-12 flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/50">
                                        <div className="p-4 bg-slate-900 rounded-full mb-3">
                                            <Check className="w-8 h-8 text-slate-400" />
                                        </div>
                                        <p className="font-bold text-lg text-slate-400">完了！</p>
                                        <p className="mt-1 text-slate-500">全てのタスクを消化しました</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
