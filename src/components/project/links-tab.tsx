'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ExternalLink, Link as LinkIcon, MoreHorizontal, Plus, Trash2, Check } from "lucide-react"
import { v4 as uuidv4 } from 'uuid'
import { cn } from "@/lib/utils"

interface LinkItem {
    id: string
    title: string
    url: string
    description: string
    createdAt: string
    color?: string // 'default' | 'red' | 'blue' etc.
}

interface LinksTabProps {
    projectId: string
}

const COLOR_PALETTE = [
    { id: 'default', bg: 'bg-primary/10', text: 'text-primary' },
    { id: 'red', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400' },
    { id: 'orange', bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-600 dark:text-orange-400' },
    { id: 'amber', bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400' },
    { id: 'green', bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400' },
    { id: 'emerald', bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600 dark:text-emerald-400' },
    { id: 'teal', bg: 'bg-teal-100 dark:bg-teal-900/30', text: 'text-teal-600 dark:text-teal-400' },
    { id: 'cyan', bg: 'bg-cyan-100 dark:bg-cyan-900/30', text: 'text-cyan-600 dark:text-cyan-400' },
    { id: 'blue', bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' },
    { id: 'indigo', bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-600 dark:text-indigo-400' },
    { id: 'violet', bg: 'bg-violet-100 dark:bg-violet-900/30', text: 'text-violet-600 dark:text-violet-400' },
    { id: 'purple', bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400' },
    { id: 'fuchsia', bg: 'bg-fuchsia-100 dark:bg-fuchsia-900/30', text: 'text-fuchsia-600 dark:text-fuchsia-400' },
    { id: 'pink', bg: 'bg-pink-100 dark:bg-pink-900/30', text: 'text-pink-600 dark:text-pink-400' },
    { id: 'rose', bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-600 dark:text-rose-400' },
]

export function LinksTab({ projectId }: LinksTabProps) {
    // Initial mock data
    const [links, setLinks] = useState<LinkItem[]>([
        {
            id: '1',
            title: '参考動画集',
            url: 'https://youtube.com',
            description: '今回のプロジェクトのトーン＆マナーの参考になる動画リストです。',
            createdAt: '2025-12-01T10:00:00Z',
            color: 'red'
        },
        {
            id: '2',
            title: '共有ドライブ',
            url: 'https://google.com/drive',
            description: '素材データなどが格納されているGoogle Driveです。',
            createdAt: '2025-12-02T14:30:00Z',
            color: 'blue'
        }
    ])

    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
    const [newLink, setNewLink] = useState({ title: '', url: '', description: '' })
    const [deleteLinkId, setDeleteLinkId] = useState<string | null>(null)

    const handleAddLink = () => {
        if (!newLink.title || !newLink.url) return

        const link: LinkItem = {
            id: uuidv4(),
            title: newLink.title,
            url: newLink.url,
            description: newLink.description,
            createdAt: new Date().toISOString(),
            color: 'default'
        }

        setLinks([link, ...links])
        setNewLink({ title: '', url: '', description: '' })
        setIsAddDialogOpen(false)
    }

    const confirmDelete = () => {
        if (deleteLinkId) {
            setLinks(links.filter(link => link.id !== deleteLinkId))
            setDeleteLinkId(null)
        }
    }

    const handleColorChange = (linkId: string, colorId: string) => {
        setLinks(links.map(link =>
            link.id === linkId ? { ...link, color: colorId } : link
        ))
    }

    const getLinkColor = (colorId?: string) => {
        const color = COLOR_PALETTE.find(c => c.id === colorId) || COLOR_PALETTE[0]
        return color
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">リンク集</h3>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            リンクを追加
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>新しいリンクを追加</DialogTitle>
                            <DialogDescription>
                                プロジェクトに関連するリンクを追加してください。
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="title">タイトル</Label>
                                <Input
                                    id="title"
                                    placeholder="例：参考資料フォルダ"
                                    value={newLink.title}
                                    onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="url">URL</Label>
                                <Input
                                    id="url"
                                    placeholder="https://..."
                                    value={newLink.url}
                                    onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="description">説明（任意）</Label>
                                <Textarea
                                    id="description"
                                    placeholder="リンクに関する説明を入力..."
                                    value={newLink.description}
                                    onChange={(e) => setNewLink({ ...newLink, description: e.target.value })}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>キャンセル</Button>
                            <Button onClick={handleAddLink} disabled={!newLink.title || !newLink.url}>追加</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="space-y-3">
                {links.map((link) => {
                    const colorStyle = getLinkColor(link.color)
                    return (
                        <div key={link.id} className="flex items-center p-4 rounded-lg border border-border bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all group">
                            <Popover>
                                <PopoverTrigger asChild>
                                    <button
                                        className={cn(
                                            "p-2 rounded-md shrink-0 mr-4 transition-transform hover:scale-110 focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2",
                                            colorStyle.bg,
                                            colorStyle.text
                                        )}
                                        title="アイコンの色を変更"
                                    >
                                        <LinkIcon className="h-4 w-4" />
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent className="w-64 p-3" align="start">
                                    <div className="grid grid-cols-5 gap-2">
                                        {COLOR_PALETTE.map((color) => (
                                            <button
                                                key={color.id}
                                                className={cn(
                                                    "w-8 h-8 rounded-md flex items-center justify-center transition-all hover:scale-110 focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-1",
                                                    color.bg,
                                                    color.text,
                                                    link.color === color.id && "ring-2 ring-ring ring-offset-1"
                                                )}
                                                onClick={() => handleColorChange(link.id, color.id)}
                                                title={color.id}
                                            >
                                                {link.color === color.id && <Check className="h-4 w-4" />}
                                            </button>
                                        ))}
                                    </div>
                                </PopoverContent>
                            </Popover>

                            <div className="w-[200px] shrink-0 mr-6">
                                <h4 className="font-medium truncate" title={link.title}>
                                    {link.title}
                                </h4>
                            </div>

                            <div className="flex-1 min-w-0 mr-6 border-l border-border/50 pl-6">
                                <p className="text-sm text-muted-foreground truncate" title={link.description}>
                                    {link.description || '説明はありません'}
                                </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <Button variant="outline" size="sm" asChild>
                                    <a href={link.url} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="mr-2 h-3 w-3" />
                                        開く
                                    </a>
                                </Button>

                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                            className="text-destructive focus:text-destructive"
                                            onClick={() => setDeleteLinkId(link.id)}
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            削除
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    )
                })}
            </div>

            <AlertDialog open={!!deleteLinkId} onOpenChange={(open) => !open && setDeleteLinkId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>リンクを削除しますか？</AlertDialogTitle>
                        <AlertDialogDescription>
                            この操作は取り消せません。本当に削除してもよろしいですか？
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>キャンセル</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            削除
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
