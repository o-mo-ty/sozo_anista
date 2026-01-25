'use client'

import { AppLayout } from '@/components/app-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FileText, ArrowRight, Clock, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export default function Home() {
  // Mock Data for Projects
  const activeProjects = [
    {
      id: '1',
      title: '株式会社 ○○ エナジードリンクのPRアニメ動画制作',
      client: '株式会社 ○○',
      status: '進行中',
      phase: '字コンテ: 修正',
      progress: 60,
      lastUpdate: '2024-01-08 14:30',
    },
    {
      id: '2',
      title: 'Project Beta プロモーション動画',
      client: 'Client B',
      status: '確認待ち',
      phase: 'ビデオラフ: 確認',
      progress: 85,
      lastUpdate: '2024-01-07 09:15',
    },
    {
      id: '3',
      title: '新サービス紹介アニメーション',
      client: '株式会社 デルタ',
      status: '未着手',
      phase: '開始: プロジェクト作成',
      progress: 0,
      lastUpdate: '2024-01-05 18:00',
    },
    {
      id: '4',
      title: '採用向け会社紹介動画',
      client: 'HR Tech Inc.',
      status: '進行中',
      phase: 'ヒアリング: シート記入',
      progress: 15,
      lastUpdate: '2024-01-08 10:00',
    },
    {
      id: '5',
      title: '夏季キャンペーンCM',
      client: 'サマー株式会社',
      status: '完了',
      phase: 'ビデオラフ: 納品済',
      progress: 100,
      lastUpdate: '2023-12-28 15:45',
    },
  ]

  const today = new Date().toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'long' })

  return (
    <AppLayout>
      <div className="space-y-8 max-w-7xl mx-auto pb-20">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">プロジェクト状況</h1>
            <p className="text-muted-foreground mt-1">
              <span className="font-medium text-foreground">{activeProjects.length}件</span>のプロジェクトがアクティブです。
            </p>
          </div>
          <Button asChild className="shrink-0">
            <Link href="/projects/new">
              <Sparkles className="mr-2 h-4 w-4" />
              新規プロジェクト作成
            </Link>
          </Button>
        </div>

        {/* Project List Table */}
        <div className="rounded-md border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[300px]">プロジェクト名</TableHead>
                <TableHead>クライアント</TableHead>
                <TableHead>現在のフェーズ</TableHead>
                <TableHead>ステータス</TableHead>
                <TableHead>進捗</TableHead>
                <TableHead className="text-right">最終更新</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeProjects.map((project) => (
                <TableRow key={project.id} className="group">
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded bg-primary/10 text-primary">
                        <FileText className="h-4 w-4" />
                      </div>
                      <Link href={`/projects/${project.id}`} className="hover:underline decoration-primary underline-offset-4 line-clamp-1">
                        {project.title}
                      </Link>
                    </div>
                  </TableCell>
                  <TableCell>{project.client}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-normal bg-muted/50">
                      {project.phase}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      project.status === '進行中' ? 'default' :
                        project.status === '確認待ち' ? 'secondary' :
                          project.status === '完了' ? 'outline' : 'secondary'
                    } className={cn(
                      "font-normal",
                      project.status === '確認待ち' && "bg-orange-100 text-orange-700 hover:bg-orange-100/80 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800"
                    )}>
                      {project.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="w-[150px]">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all duration-500"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground w-8 text-right">{project.progress}%</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground text-sm">
                    <div className="flex items-center justify-end gap-1">
                      <Clock className="h-3 w-3" />
                      {project.lastUpdate}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" asChild>
                      <Link href={`/projects/${project.id}`}>
                        <ArrowRight className="h-4 w-4" />
                        <span className="sr-only">詳細を開く</span>
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </AppLayout>
  )
}
