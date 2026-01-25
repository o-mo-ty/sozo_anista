'use client'

import { AppLayout } from '@/components/app-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Search, Filter, X, Mail, Shield, User as UserIcon, Building2, Briefcase, PenTool } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/page-header'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import { createClient } from '@/utils/supabase/client'
import { useEffect } from 'react'

type User = {
    id: string
    name: string
    email: string // Email is strictly private in Supabase Auth, might be missing in public profile
    role: 'pm' | 'creator' | 'client'
    avatar?: string
    company: string
}

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [isSearchOpen, setIsSearchOpen] = useState(false)
    const [isFilterOpen, setIsFilterOpen] = useState(false)
    const [roleFilter, setRoleFilter] = useState<'pm' | 'creator' | 'client' | null>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [newUser, setNewUser] = useState<{
        name: string
        email: string
        role: 'pm' | 'creator' | 'client'
        company: string
    }>({
        name: '',
        email: '',
        role: 'client',
        company: ''
    })

    const supabase = createClient()

    useEffect(() => {
        const fetchUsers = async () => {
            setIsLoading(true)
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .order('created_at', { ascending: false })

            if (data) {
                const mappedUsers: User[] = data.map((profile: any) => ({
                    id: profile.id,
                    name: profile.display_name || 'No Name',
                    email: profile.email || 'hidden@example.com', // Profile doesn't have email column yet
                    role: profile.role || 'client',
                    company: profile.company_name || '-',
                    avatar: ''
                }))
                setUsers(mappedUsers)
            }
            if (error) {
                console.error('Error fetching profiles:', error)
            }
            setIsLoading(false)
        }
        fetchUsers()
    }, [])

    const filteredUsers = users.filter(user => {
        const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.company.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesFilter = roleFilter ? user.role === roleFilter : true
        return matchesSearch && matchesFilter
    })

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'pm':
                return <Badge className="bg-purple-500/10 text-purple-600 border-purple-500/20 hover:bg-purple-500/20">制作PM</Badge>
            case 'creator':
                return <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 hover:bg-blue-500/20">制作メンバー</Badge>
            case 'client':
                return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/20">クライアント</Badge>
            default:
                return <Badge variant="outline" className="text-muted-foreground border-border">その他</Badge>
        }
    }

    const getRoleIcon = (role: string) => {
        switch (role) {
            case 'pm':
                return <Briefcase className="h-3 w-3 text-purple-600" />
            case 'creator':
                return <PenTool className="h-3 w-3 text-blue-600" />
            case 'client':
                return <UserIcon className="h-3 w-3 text-emerald-600" />
            default:
                return <UserIcon className="h-3 w-3 text-muted-foreground" />
        }
    }

    const handleCreateUser = () => {
        if (!newUser.name || !newUser.email) return // Simple validation

        const user: User = {
            id: Math.random().toString(36).substr(2, 9),
            ...newUser
        }

        setUsers([user, ...users])
        setIsDialogOpen(false)
        setNewUser({ name: '', email: '', role: 'client', company: '' }) // Reset form
    }

    return (
        <AppLayout>
            <div>
                <div>
                    {/* Header */}
                    <PageHeader
                        title="ユーザー一覧"
                        description="システムを利用するユーザーを管理します。"
                    />

                    {/* Unified Card Container */}
                    <div className="rounded-2xl border border-border bg-card overflow-hidden backdrop-blur-sm shadow-xl">
                        {/* Card Header / Action Bar */}
                        <div className="p-4 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4 bg-muted/30">
                            <div className="text-sm text-muted-foreground font-medium pl-2">
                                全 {filteredUsers.length} 名のユーザー
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Expandable Search */}
                                <div className={`relative transition-all duration-300 ease-in-out ${isSearchOpen ? 'w-64' : 'w-10'}`}>
                                    {isSearchOpen ? (
                                        <div className="relative">
                                            <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                autoFocus
                                                placeholder="名前、メール、会社名で検索..."
                                                className="pl-9 pr-8 bg-background border-border focus:ring-primary transition-all h-9 text-sm"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                onBlur={() => !searchQuery && setIsSearchOpen(false)}
                                            />
                                            <button
                                                onClick={() => {
                                                    setSearchQuery('')
                                                    setIsSearchOpen(false)
                                                }}
                                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    ) : (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => setIsSearchOpen(true)}
                                            className="text-muted-foreground hover:text-foreground hover:bg-accent h-9 w-9"
                                        >
                                            <Search className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>

                                {/* Filter Button */}
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setIsFilterOpen(!isFilterOpen)}
                                    className={`transition-colors h-9 w-9 ${isFilterOpen || roleFilter ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-accent'}`}
                                >
                                    <Filter className="h-4 w-4" />
                                </Button>

                                <div className="h-6 w-px bg-border mx-2" />

                                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                    <DialogTrigger asChild>
                                        <Button className="bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 shadow-none h-9 text-sm px-4">
                                            <Plus className="mr-2 h-4 w-4" />
                                            新規ユーザー
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[480px] bg-background border-border text-foreground p-0 overflow-hidden gap-0">
                                        <DialogHeader className="p-6 bg-muted/30 border-b border-border flex flex-row items-start gap-4 space-y-0">
                                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                                                <UserIcon className="h-5 w-5 text-primary" />
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <DialogTitle className="text-xl">新規ユーザー作成</DialogTitle>
                                                <DialogDescription className="text-muted-foreground">
                                                    新しいユーザーのアカウント情報を入力してください。
                                                </DialogDescription>
                                            </div>
                                        </DialogHeader>

                                        <div className="p-6 space-y-5">
                                            <div className="space-y-2">
                                                <Label htmlFor="name" className="text-foreground text-xs font-medium ml-1">
                                                    名前 <span className="text-red-500">*</span>
                                                </Label>
                                                <div className="relative">
                                                    <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                    <Input
                                                        id="name"
                                                        placeholder="山田 太郎"
                                                        value={newUser.name}
                                                        onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                                        className="pl-9 bg-background border-border focus:ring-primary focus:border-primary transition-all"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="email" className="text-foreground text-xs font-medium ml-1">
                                                    メールアドレス <span className="text-red-500">*</span>
                                                </Label>
                                                <div className="relative">
                                                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        placeholder="taro@example.com"
                                                        value={newUser.email}
                                                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                                        className="pl-9 bg-background border-border focus:ring-primary focus:border-primary transition-all"
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="company" className="text-foreground text-xs font-medium ml-1">
                                                        会社名
                                                    </Label>
                                                    <div className="relative">
                                                        <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                        <Input
                                                            id="company"
                                                            placeholder="株式会社..."
                                                            value={newUser.company}
                                                            onChange={(e) => setNewUser({ ...newUser, company: e.target.value })}
                                                            className="pl-9 bg-background border-border focus:ring-primary focus:border-primary transition-all"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label htmlFor="role" className="text-foreground text-xs font-medium ml-1">
                                                        役割
                                                    </Label>
                                                    <Select
                                                        value={newUser.role}
                                                        onValueChange={(value: 'pm' | 'creator' | 'client') => setNewUser({ ...newUser, role: value })}
                                                    >
                                                        <SelectTrigger className="bg-background border-border focus:ring-primary focus:border-primary">
                                                            <SelectValue placeholder="役割を選択" />
                                                        </SelectTrigger>
                                                        <SelectContent className="bg-popover border-border">
                                                            <SelectItem value="client">
                                                                <div className="flex items-center gap-2">
                                                                    <UserIcon className="h-3 w-3 text-emerald-600" />
                                                                    <span>クライアント</span>
                                                                </div>
                                                            </SelectItem>
                                                            <SelectItem value="pm">
                                                                <div className="flex items-center gap-2">
                                                                    <Briefcase className="h-3 w-3 text-purple-600" />
                                                                    <span>制作PM</span>
                                                                </div>
                                                            </SelectItem>
                                                            <SelectItem value="creator">
                                                                <div className="flex items-center gap-2">
                                                                    <PenTool className="h-3 w-3 text-blue-600" />
                                                                    <span>制作メンバー</span>
                                                                </div>
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                        </div>

                                        <DialogFooter className="p-6 py-4 bg-muted/30 border-t-0 items-center">
                                            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="text-muted-foreground hover:text-foreground hover:bg-accent">
                                                キャンセル
                                            </Button>
                                            <Button
                                                onClick={handleCreateUser}
                                                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 border border-primary/20"
                                            >
                                                ユーザーを作成
                                            </Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>

                        {/* Expandable Filter Bar (Inside Card) */}
                        <div className={`overflow-hidden transition-all duration-300 ease-in-out bg-muted/30 border-b border-border ${isFilterOpen ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'}`}>
                            <div className="flex items-center gap-2 p-3 pl-6">
                                <span className="text-xs text-muted-foreground mr-2">役割:</span>
                                <Badge
                                    variant="outline"
                                    className={`cursor-pointer px-3 py-1 border-border hover:bg-accent transition-colors ${!roleFilter ? 'bg-accent text-foreground border-border' : 'text-muted-foreground'}`}
                                    onClick={() => setRoleFilter(null)}
                                >
                                    すべて
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className={`cursor-pointer px-3 py-1 border-purple-500/30 hover:bg-purple-500/20 transition-colors ${roleFilter === 'pm' ? 'bg-purple-500/20 text-purple-600 border-purple-500/50' : 'text-muted-foreground'}`}
                                    onClick={() => setRoleFilter('pm')}
                                >
                                    制作PM
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className={`cursor-pointer px-3 py-1 border-blue-500/30 hover:bg-blue-500/20 transition-colors ${roleFilter === 'creator' ? 'bg-blue-500/20 text-blue-600 border-blue-500/50' : 'text-muted-foreground'}`}
                                    onClick={() => setRoleFilter('creator')}
                                >
                                    制作メンバー
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className={`cursor-pointer px-3 py-1 border-emerald-500/30 hover:bg-emerald-500/20 transition-colors ${roleFilter === 'client' ? 'bg-emerald-500/20 text-emerald-600 border-emerald-500/50' : 'text-muted-foreground'}`}
                                    onClick={() => setRoleFilter('client')}
                                >
                                    クライアント
                                </Badge>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-muted/30 border-b border-border">
                                    <TableRow className="border-none hover:bg-transparent">
                                        <TableHead className="text-muted-foreground font-medium pl-6 h-12">ユーザー名</TableHead>
                                        <TableHead className="text-muted-foreground font-medium h-12">会社名</TableHead>
                                        <TableHead className="text-muted-foreground font-medium h-12">役割</TableHead>
                                        <TableHead className="text-muted-foreground font-medium h-12">メールアドレス</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredUsers.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                                                ユーザーが見つかりません
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredUsers.map((user) => (
                                            <TableRow
                                                key={user.id}
                                                className="border-b border-border hover:bg-accent/50 group cursor-pointer transition-all"
                                            >
                                                <TableCell className="font-medium text-foreground pl-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="h-8 w-8 ring-1 ring-border">
                                                            <AvatarImage src={user.avatar} />
                                                            <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                                                                {user.name.slice(0, 2)}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <span className="group-hover:text-primary transition-colors">{user.name}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    <div className="flex items-center gap-2">
                                                        <Building2 className="h-3 w-3 text-muted-foreground" />
                                                        {user.company}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {getRoleIcon(user.role)}
                                                        {getRoleBadge(user.role)}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    <div className="flex items-center gap-2">
                                                        <Mail className="h-3 w-3 text-muted-foreground" />
                                                        {user.email}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    )
}
