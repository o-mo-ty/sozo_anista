'use client'

import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    useReactTable,
    Row,
} from '@tanstack/react-table'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Trash2, Play, Image as ImageIcon, GripVertical, History as HistoryIcon, Sparkles, Search, Filter, List, LayoutGrid, MoreHorizontal, Save, Check } from 'lucide-react'
import { useState, useMemo, useEffect, useCallback } from 'react'
import {
    DndContext,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    closestCenter,
    DragEndEvent,
} from '@dnd-kit/core'
import {
    arrayMove,
    SortableContext,
    verticalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { v4 as uuidv4 } from 'uuid'
import { usePreventNavigation } from '@/hooks/use-prevent-navigation'
import { createClient } from '@/utils/supabase/client'

// Type definition for a Scene
export type Scene = {
    id: string
    sceneNo: number
    action: string
    dialogue: string
    duration: number
    imageUrl?: string
    videoUrl?: string
    status: 'pending' | 'generating' | 'completed' | 'approved'
}

// Helper to format seconds into MM:SS
const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0')
    const s = (seconds % 60).toString().padStart(2, '0')
    return `${m}:${s}`
}

// Draggable Row Component
const DraggableRow = ({ row, onInsert }: { row: Row<Scene>, onInsert: () => void }) => {
    const { transform, transition, setNodeRef, isDragging } = useSortable({
        id: row.original.id,
    })

    const style: React.CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition: transition,
        opacity: isDragging ? 0.8 : 1,
        zIndex: isDragging ? 1 : 0,
        position: 'relative',
    }

    return (
        <TableRow
            ref={setNodeRef}
            style={style}
            data-state={row.getIsSelected() && "selected"}
            className="border-border hover:bg-muted/50 group relative"
        >
            {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id} className="py-4 align-top">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}

                    {/* Insert Button - Rendered in 'action' column but positioned relative to the Row (tr) */}
                    {cell.column.id === 'action' && (
                        <div className="absolute -bottom-4 left-0 right-0 h-8 flex items-center justify-center z-50 opacity-0 hover:opacity-100 transition-opacity duration-200 cursor-pointer">
                            {/* Visual line */}
                            <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-primary/50 transform -translate-y-1/2 w-full"></div>

                            {/* Button */}
                            <div
                                className="bg-primary text-primary-foreground rounded-full p-1 shadow-lg hover:scale-110 transition-transform flex items-center justify-center z-10"
                                onClick={(e) => {
                                    e.stopPropagation(); // Prevent row click if any
                                    onInsert();
                                }}
                                title="シーンを挿入"
                            >
                                <Plus className="h-4 w-4" />
                            </div>
                        </div>
                    )}
                </TableCell>
            ))}
        </TableRow>
    )
}

interface StoryboardTabProps {
    projectId: string
}

export function StoryboardTab({ projectId }: StoryboardTabProps) {
    const [data, setData] = useState<Scene[]>([])
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const supabase = createClient()

    // Protect against accidental navigation
    usePreventNavigation(hasUnsavedChanges)

    useEffect(() => {
        const loadData = async () => {
            if (!projectId) return
            setIsLoading(true)
            const { data: scenes, error } = await supabase
                .from('scenes')
                .select('*')
                .eq('project_id', projectId)
                .order('scene_no', { ascending: true })

            if (scenes) {
                const formattedScenes: Scene[] = scenes.map((s: any) => ({
                    id: s.id,
                    sceneNo: s.scene_no,
                    action: s.action || '',
                    dialogue: s.dialogue || '',
                    duration: s.duration || 0,
                    imageUrl: s.video_url, // Using video_url as image for now or need separate column
                    status: s.status as any
                }))
                setData(formattedScenes)
            }
            setIsLoading(false)
        }
        loadData()
    }, [projectId])

    // Calculate total duration for footer
    const totalDuration = useMemo(() => {
        return data.reduce((acc, scene) => acc + (scene.duration || 0), 0)
    }, [data])

    // Helper to update scene data
    const updateScene = (id: string, field: keyof Scene, value: any) => {
        setData(prev => prev.map(scene =>
            scene.id === id ? { ...scene, [field]: value } : scene
        ))
        setHasUnsavedChanges(true)
    }

    // Helper to insert a new scene
    const insertScene = (index: number) => {
        const newScene: Scene = {
            id: uuidv4(),
            sceneNo: 0, // Will be recalculated
            action: '',
            dialogue: '',
            duration: 3,
            status: 'pending',
        }

        setData(prev => {
            const newData = [...prev]
            newData.splice(index + 1, 0, newScene)
            return newData
        })
        setHasUnsavedChanges(true)
    }

    // Helper to delete a scene
    const deleteScene = useCallback((id: string) => {
        setData(prev => prev.filter(scene => scene.id !== id))
        setHasUnsavedChanges(true)
    }, [])

    const handleSave = async () => {
        setIsSaving(true)
        try {
            // Upsert all scenes
            // Note: This is inefficient for large lists, but fine for prototype
            const scenesToSave = data.map((scene, index) => ({
                id: scene.id.length < 36 ? undefined : scene.id, // Handle new scenes (if using fake IDs initially, but we use uuidv4 so it's fine, actually we need to handle new vs existing. uuidv4 is fine for ID if we let DB handle it or we generate it. Supabase gen_random_uuid is default. If we send ID, it uses it.)
                // Actually, if we generated ID on client, we can send it.
                project_id: projectId,
                scene_no: index + 1,
                action: scene.action,
                dialogue: scene.dialogue,
                duration: scene.duration,
                status: scene.status
            }))

            const { error } = await supabase
                .from('scenes')
                .upsert(scenesToSave)

            if (error) throw error

            // Also delete scenes that are not in data anymore?
            // For now, we just upsert. Deletion logic would require tracking deleted IDs.
            // Let's assume simple upsert for now.

            setHasUnsavedChanges(false)
            alert('保存しました')
        } catch (e) {
            console.error('Error saving scenes:', e)
            alert('保存に失敗しました')
        } finally {
            setIsSaving(false)
        }
    }

    const handleComplete = async () => {
        if (hasUnsavedChanges) {
            alert('先に変更を保存してください')
            return
        }
        if (!confirm('字コンテを完了とし、クライアントに確認依頼を送りますか？')) return

        setIsSaving(true)
        try {
            // 1. Get current version count to determine next version number
            const { count, error: countError } = await supabase
                .from('storyboard_versions')
                .select('*', { count: 'exact', head: true })
                .eq('project_id', projectId)

            if (countError) throw countError
            const nextVersion = (count || 0) + 1

            // 2. Save snapshot to storyboard_versions
            // We need to fetch the latest scenes data from DB to ensure we have the exact state being saved
            // (Although 'data' state should be synced because we checked hasUnsavedChanges)
            const { data: currentScenes, error: fetchError } = await supabase
                .from('scenes')
                .select('*')
                .eq('project_id', projectId)
                .order('scene_no', { ascending: true })

            if (fetchError) throw fetchError

            const { error: versionError } = await supabase
                .from('storyboard_versions')
                .insert({
                    project_id: projectId,
                    version_number: nextVersion,
                    name: `Version ${nextVersion}`,
                    scenes_data: currentScenes,
                    comment: 'クライアント確認依頼'
                })

            if (versionError) throw versionError

            // 3. Update project status to 'review'
            const { error: updateError } = await supabase
                .from('projects')
                .update({ status: 'review' })
                .eq('id', projectId)

            if (updateError) throw updateError

            alert('バージョンを保存し、クライアントに確認依頼を送信しました')
        } catch (e) {
            console.error('Error completing storyboard:', e)
            alert('送信に失敗しました')
        } finally {
            setIsSaving(false)
        }
    }

    const columns = useMemo<ColumnDef<Scene>[]>(() => [
        {
            id: 'drag',
            header: '',
            cell: ({ row }) => {
                const { attributes, listeners } = useSortable({
                    id: row.original.id,
                })
                return (
                    <div className="flex items-center justify-center h-full pt-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground hover:bg-accent"
                            {...attributes}
                            {...listeners}
                        >
                            <GripVertical className="h-5 w-5" />
                        </Button>
                    </div>
                )
            },
            size: 40,
        },
        {
            id: 'time',
            header: '時間',
            cell: ({ row, table }) => {
                const rows = table.getRowModel().rows
                const currentIndex = row.index

                let startTimeInSeconds = 0
                for (let i = 0; i < currentIndex; i++) {
                    startTimeInSeconds += rows[i].original.duration || 0
                }

                const duration = row.original.duration || 0
                const endTimeInSeconds = startTimeInSeconds + duration

                return (
                    <div className="text-xs text-muted-foreground font-mono pt-3 whitespace-nowrap">
                        {formatTime(startTimeInSeconds)}〜{formatTime(endTimeInSeconds)}
                    </div>
                )
            },
            size: 120,
        },
        {
            accessorKey: 'duration',
            header: '秒数',
            cell: ({ row }) => (
                <div className="flex items-center gap-1 pt-2">
                    <Input
                        type="number"
                        value={row.original.duration}
                        onChange={(e) => updateScene(row.original.id, 'duration', Number(e.target.value))}
                        className="w-16 bg-background border-border text-center"
                        min={0}
                    />
                    <span className="text-xs text-muted-foreground">sec</span>
                </div>
            ),
            size: 100,
        },
        {
            accessorKey: 'action',
            header: 'シーン',
            cell: ({ row }) => (
                <Textarea
                    value={row.original.action}
                    onChange={(e) => updateScene(row.original.id, 'action', e.target.value)}
                    className="min-h-[80px] bg-transparent border-none focus:ring-1 focus:ring-primary resize-none"
                    placeholder="シーンの内容を入力..."
                />
            ),
            size: 300,
        },
        {
            accessorKey: 'dialogue',
            header: 'セリフ',
            cell: ({ row }) => (
                <Textarea
                    value={row.original.dialogue}
                    onChange={(e) => updateScene(row.original.id, 'dialogue', e.target.value)}
                    className="min-h-[80px] bg-transparent border-none focus:ring-1 focus:ring-primary resize-none"
                    placeholder="セリフを入力..."
                />
            ),
            size: 300,
        },
        {
            id: 'preview',
            header: 'プレビュー',
            cell: ({ row }) => {
                const scene = row.original
                return (
                    <div className="w-[160px] h-[90px] bg-muted rounded-md border border-border flex items-center justify-center relative group overflow-hidden">
                        {scene.imageUrl ? (
                            <img src={scene.imageUrl} alt={`Scene ${scene.sceneNo}`} className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-muted-foreground flex flex-col items-center gap-1">
                                <ImageIcon className="h-6 w-6" />
                                <span className="text-[10px]">No Image</span>
                            </div>
                        )}

                        {/* Hover Actions */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full">
                                <Play className="h-3 w-3" />
                            </Button>
                        </div>
                    </div>
                )
            },
            size: 200,
        },
        {
            id: 'actions',
            header: '操作',
            cell: ({ row }) => (
                <div className="flex flex-col gap-2 items-center">
                    <Button
                        size="sm"
                        variant="ghost"
                        className="w-full text-primary hover:text-primary/80 hover:bg-primary/10 h-8"
                    >
                        <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                        <span className="text-xs font-medium">生成</span>
                    </Button>
                    <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-muted-foreground hover:text-red-500"
                        onClick={(e) => {
                            e.stopPropagation()
                            deleteScene(row.original.id)
                        }}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ),
            size: 100,
        },
    ], [deleteScene])

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getRowId: (row) => row.id,
    })

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor)
    )

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event
        if (active && over && active.id !== over.id) {
            setData((old) => {
                const oldIndex = old.findIndex((item) => item.id === active.id)
                const newIndex = old.findIndex((item) => item.id === over.id)
                return arrayMove(old, oldIndex, newIndex)
            })
            setHasUnsavedChanges(true)
        }
    }

    return (
        <div className="space-y-4">
            {/* Removed top "Add Scene" button as per request for modern UI */}
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-4">
                {/* Left: Search & Filter */}
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="シーンを検索..."
                            className="pl-8 h-9 w-[200px] bg-background border-border focus:ring-primary text-sm"
                        />
                    </div>
                    <Button variant="outline" size="sm" className="h-9 border-border bg-background text-muted-foreground hover:text-foreground">
                        <Filter className="mr-2 h-4 w-4" />
                        フィルター
                    </Button>
                    {isLoading && (
                        <span className="text-xs text-muted-foreground animate-pulse ml-2">
                            読み込み中...
                        </span>
                    )}
                </div>

                {/* Right: View, History, Bulk */}
                <div className="flex items-center gap-2">
                    <div className="flex items-center bg-muted/50 rounded-md border border-border p-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7 rounded-sm bg-background text-foreground shadow-sm">
                            <List className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 rounded-sm text-muted-foreground hover:text-foreground hover:bg-accent">
                            <LayoutGrid className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="h-6 w-[1px] bg-border mx-2"></div>

                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" title="バージョン履歴">
                        <HistoryIcon className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="rounded-md border border-border bg-card">
                <DndContext
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                    sensors={sensors}
                >
                    <Table>
                        <TableHeader>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id} className="border-border hover:bg-transparent">
                                    {headerGroup.headers.map((header) => {
                                        return (
                                            <TableHead key={header.id} className="text-muted-foreground font-medium">
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                        header.column.columnDef.header,
                                                        header.getContext()
                                                    )}
                                            </TableHead>
                                        )
                                    })}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            <SortableContext
                                items={data.map((row) => row.id)}
                                strategy={verticalListSortingStrategy}
                            >
                                {table.getRowModel().rows?.length ? (
                                    table.getRowModel().rows.map((row) => (
                                        <DraggableRow
                                            key={row.id}
                                            row={row}
                                            onInsert={() => insertScene(row.index)}
                                        />
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={columns.length} className="h-24 text-center">
                                            No results.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </SortableContext>
                        </TableBody>
                    </Table>
                </DndContext>
            </div>

            {/* Bottom Add Button for empty state or end of list */}
            <div className="flex justify-center">
                <Button
                    variant="ghost"
                    className="text-muted-foreground hover:text-foreground hover:bg-accent w-full border border-dashed border-border"
                    onClick={() => insertScene(data.length - 1)}
                >
                    <Plus className="mr-2 h-4 w-4" />
                    新しいシーンを追加
                </Button>
            </div>

            <div className="sticky bottom-0 z-10 bg-background/90 backdrop-blur-sm flex justify-end gap-4 mt-8 pt-4 border-t border-border items-center h-16 -mx-6 px-6">
                <div className="text-right text-sm text-muted-foreground mr-auto">
                    合計時間: <span className="text-foreground font-bold">{totalDuration.toFixed(1)}</span> 秒
                </div>

                {hasUnsavedChanges && (
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <Button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20"
                        >
                            {isSaving ? (
                                <>
                                    <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                                    保存中...
                                </>
                            ) : (
                                <>
                                    <Save className="mr-2 h-4 w-4" />
                                    変更を保存
                                </>
                            )}
                        </Button>
                    </div>
                )}

                <div className="h-6 w-[1px] bg-border mx-2"></div>

                <Button
                    onClick={handleComplete}
                    disabled={isSaving || hasUnsavedChanges}
                    className="bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/20"
                >
                    <Check className="mr-2 h-4 w-4" />
                    完了・確認依頼
                </Button>
            </div>
        </div>
    )
}
