'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useSidebar } from '@/components/sidebar-provider'
import {
    LayoutDashboard,
    FolderOpen,
    Settings,
    LogOut,
    Plus,
    Video,
    FileText,
    Sparkles,
    Home,
    PanelLeftClose,
    PanelLeftOpen,
    UserCircle,
    Users,
} from 'lucide-react'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTheme } from "next-themes"
import { Sun, Moon, Monitor } from "lucide-react"

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
    className?: string
}

export function Sidebar({ className }: SidebarProps) {
    const pathname = usePathname()
    const { isCollapsed, toggleSidebar } = useSidebar()
    const { setTheme } = useTheme()

    return (
        <div
            className={cn(
                'pb-4 border-r border-sidebar-border bg-sidebar/95 backdrop-blur-xl h-screen fixed left-0 top-0 z-50 transition-all duration-300 ease-in-out',
                isCollapsed ? 'w-20' : 'w-64',
                className
            )}
        >
            <div className="space-y-4 py-4 h-full flex flex-col">
                <div className="px-3 py-2 flex-1">
                    <div className={cn("flex items-center mb-8 transition-all duration-300", isCollapsed ? "justify-center px-0" : "gap-3 px-4")}>
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 border border-white/10 shrink-0">
                            <Logo className="h-5 w-5 text-white" />
                        </div>
                        {!isCollapsed && (
                            <div className="flex flex-col overflow-hidden whitespace-nowrap">
                                <span className="font-bold text-lg tracking-tight leading-none text-sidebar-foreground">
                                    SOZO
                                </span>
                                <span className="text-[10px] font-medium text-muted-foreground tracking-widest uppercase">
                                    Anime Studio
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Button
                            asChild
                            variant={pathname === '/' ? 'secondary' : 'ghost'}
                            className={cn(
                                "w-full transition-all duration-300",
                                isCollapsed
                                    ? "h-auto flex-col justify-center gap-1 py-3 px-0"
                                    : "justify-start"
                            )}
                        >
                            <Link href="/">
                                <LayoutDashboard className={cn("transition-all", isCollapsed ? "h-6 w-6 mb-1" : "mr-2 h-4 w-4")} />
                                <span className={cn("transition-all", isCollapsed ? "text-[10px] leading-tight text-center" : "")}>
                                    {isCollapsed ? <>ダッシュ<br />ボード</> : "ダッシュボード"}
                                </span>
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant={pathname === '/projects/new' ? 'secondary' : 'ghost'}
                            className={cn(
                                "w-full transition-all duration-300",
                                isCollapsed
                                    ? "h-auto flex-col justify-center gap-1 py-3 px-0"
                                    : "justify-start mb-2"
                            )}
                        >
                            <Link href="/projects/new">
                                <Plus className={cn("transition-all", isCollapsed ? "h-6 w-6 mb-1" : "mr-2 h-4 w-4")} />
                                <span className={cn("transition-all", isCollapsed ? "text-[10px] leading-tight text-center" : "")}>
                                    {isCollapsed ? <>プロジェクト<br />作成</> : "プロジェクト作成"}
                                </span>
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant={pathname === '/projects' ? 'secondary' : 'ghost'}
                            className={cn(
                                "w-full transition-all duration-300",
                                isCollapsed
                                    ? "h-auto flex-col justify-center gap-1 py-3 px-0"
                                    : "justify-start"
                            )}
                        >
                            <Link href="/projects">
                                <FolderOpen className={cn("transition-all", isCollapsed ? "h-6 w-6 mb-1" : "mr-2 h-4 w-4")} />
                                <span className={cn("transition-all", isCollapsed ? "text-[10px] leading-tight text-center" : "")}>
                                    {isCollapsed ? <>プロジェクト<br />一覧</> : "プロジェクト一覧"}
                                </span>
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant={pathname === '/users' ? 'secondary' : 'ghost'}
                            className={cn(
                                "w-full transition-all duration-300",
                                isCollapsed
                                    ? "h-auto flex-col justify-center gap-1 py-3 px-0"
                                    : "justify-start"
                            )}
                        >
                            <Link href="/users">
                                <Users className={cn("transition-all", isCollapsed ? "h-6 w-6 mb-1" : "mr-2 h-4 w-4")} />
                                <span className={cn("transition-all", isCollapsed ? "text-[10px] leading-tight text-center" : "")}>
                                    {isCollapsed ? <>ユーザー<br />一覧</> : "ユーザー一覧"}
                                </span>
                            </Link>
                        </Button>
                    </div>
                </div>



                <div className={cn("px-4 mt-auto", isCollapsed ? "px-2" : "px-4")}>
                    {/* Toggle Button */}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={toggleSidebar}
                        className={cn(
                            "w-full mb-4 text-muted-foreground hover:text-foreground hover:bg-accent",
                            isCollapsed ? "h-10 p-0" : "justify-center"
                        )}
                    >
                        {isCollapsed ? (
                            <PanelLeftOpen className="h-5 w-5" />
                        ) : (
                            <div className="flex items-center gap-2">
                                <PanelLeftClose className="h-4 w-4" />
                                <span>メニューを閉じる</span>
                            </div>
                        )}
                    </Button>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <div className={cn(
                                "flex items-center gap-3 p-2 rounded-lg bg-sidebar-accent/50 border border-sidebar-border transition-all duration-300 cursor-pointer hover:bg-sidebar-accent",
                                isCollapsed ? "justify-center flex-col p-1 border-none bg-transparent" : ""
                            )}>
                                <Avatar className="h-9 w-9 shrink-0">
                                    <AvatarImage src="/avatars/01.png" alt="@shadcn" />
                                    <AvatarFallback>PM</AvatarFallback>
                                </Avatar>
                                {!isCollapsed && (
                                    <>
                                        <div className="flex-1 overflow-hidden text-left">
                                            <p className="text-sm font-medium leading-none text-sidebar-foreground truncate">Production Manager</p>
                                            <p className="text-xs text-muted-foreground truncate">pm@sozo-anime.com</p>
                                        </div>
                                        <Settings className="h-4 w-4 text-muted-foreground" />
                                    </>
                                )}
                            </div>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56" side={isCollapsed ? "right" : "top"} sideOffset={10}>
                            <DropdownMenuLabel>My Account</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setTheme("light")}>
                                <Sun className="mr-2 h-4 w-4" />
                                <span>ライトモード</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTheme("dark")}>
                                <Moon className="mr-2 h-4 w-4" />
                                <span>ダークモード</span>
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive focus:text-destructive">
                                <LogOut className="mr-2 h-4 w-4" />
                                <span>ログアウト</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    )
}
