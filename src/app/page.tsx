'use client'

import { AppLayout } from '@/components/app-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FileText, ArrowRight, CheckCircle2, Clock, CalendarDays, Sparkles, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export default function Home() {
  // Mock Data for Tasks
  const myTasks = [
    { id: 1, title: 'シナリオ案の確認', project: 'Project Alpha', deadline: '本日中', status: 'urgent', priority: 'high' },
    { id: 2, title: '字コンテの修正', project: 'Project Beta', deadline: '明日', status: 'pending', priority: 'medium' },
    { id: 3, title: '見積書の作成', project: 'Project Gamma', deadline: '12/05', status: 'normal', priority: 'low' },
  ]

  // Mock Data for Projects (Uncompleted)
  const activeProjects = [
    { id: '1', title: 'Project Alpha', client: 'Client A', status: 'In Progress', phase: 'Step 4: 字コンテ', progress: 60, lastUpdate: '2時間前', color: 'from-indigo-500 to-purple-500' },
    { id: '2', title: 'Project Beta', client: 'Client B', status: 'Review', phase: 'Step 6: ラフ動画', progress: 85, lastUpdate: '1日前', color: 'from-blue-500 to-cyan-500' },
    { id: '4', title: 'Project Delta', client: 'Client D', status: 'Planning', phase: 'Step 1: ヒアリング', progress: 10, lastUpdate: '3日前', color: 'from-emerald-500 to-teal-500' },
  ]

  const today = new Date().toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'long' })

  return (
    <AppLayout>
      <div className="space-y-10 max-w-6xl mx-auto pb-20">
        {/* Welcome Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-background to-background border border-primary/10 p-8 md:p-10 shadow-xl shadow-primary/5">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-primary/5 blur-3xl opacity-50" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-muted-foreground mb-2 font-medium">
              <CalendarDays className="h-4 w-4" />
              {today}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-2">
              おかえりなさい、<span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">Production Manager</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl text-lg">
              本日は<span className="font-semibold text-foreground mx-1">{myTasks.filter(t => t.status === 'urgent').length}件</span>の要対応タスクがあります。
              プロジェクトの進捗を確認しましょう。
            </p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Left Column: Your Tasks (4 cols) - Made narrower and visually distinct */}
          <div className="lg:col-span-4 space-y-6 bg-muted/30 p-6 rounded-2xl border border-border/50">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                あなたのタスク
              </h2>
              <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs border-rose-200 bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:border-rose-800 dark:text-rose-400">
                {myTasks.length}
              </Badge>
            </div>

            <div className="space-y-3">
              {myTasks.map((task) => (
                <Card key={task.id} className={cn(
                  "group relative overflow-hidden border-l-4 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 cursor-pointer bg-background",
                  task.status === 'urgent'
                    ? "border-l-rose-500 border-y-border border-r-border"
                    : "border-l-muted-foreground/30 border-y-border border-r-border hover:border-l-primary"
                )}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant={task.status === 'urgent' ? 'destructive' : 'secondary'} className={cn(
                        "rounded-md px-1.5 py-0 text-[10px] font-medium shadow-sm h-5",
                        task.status === 'urgent' ? "bg-rose-500 hover:bg-rose-600" : "bg-muted text-muted-foreground"
                      )}>
                        {task.status === 'urgent' ? '要対応' : task.status === 'pending' ? '未完了' : '通常'}
                      </Badge>
                      <span className={cn(
                        "text-[10px] font-medium flex items-center gap-1",
                        task.status === 'urgent' ? "text-rose-600 dark:text-rose-400" : "text-muted-foreground"
                      )}>
                        <Clock className="h-3 w-3" />
                        {task.deadline}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-foreground mb-1 group-hover:text-primary transition-colors line-clamp-2 leading-tight">
                      {task.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
                      {task.project}
                    </p>

                    <div className="flex items-center justify-end">
                      <Button size="sm" variant="ghost" className="h-7 text-[10px] group-hover:bg-primary group-hover:text-primary-foreground transition-all rounded-full px-3">
                        開始
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {myTasks.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground bg-background/50 rounded-xl border border-dashed border-border">
                  <Sparkles className="h-8 w-8 mb-2 text-muted-foreground/50" />
                  <p className="text-sm">タスクはありません</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Project Status (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
                  <FileText className="h-5 w-5" />
                </div>
                プロジェクト状況
              </h2>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground group" asChild>
                <Link href="/projects" className="flex items-center gap-1">
                  すべて見る
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {activeProjects.map((project) => (
                <Link key={project.id} href={`/projects/${project.id}`} className="block h-full">
                  <Card className="h-full bg-card border-border hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 cursor-pointer group overflow-hidden rounded-2xl">
                    <CardContent className="p-5 flex flex-col h-full">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "h-12 w-12 rounded-xl flex items-center justify-center text-white shadow-lg",
                            `bg-gradient-to-br ${project.color}`
                          )}>
                            <FileText className="h-6 w-6" />
                          </div>
                          <div>
                            <h3 className="font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">{project.title}</h3>
                            <p className="text-xs text-muted-foreground font-medium">{project.client}</p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-auto space-y-4">
                        <div className="flex items-center justify-between text-xs">
                          <span className="px-2 py-1 rounded-md bg-muted text-muted-foreground font-medium">
                            {project.phase}
                          </span>
                          <span className="text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {project.lastUpdate}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-medium">
                            <span className="text-muted-foreground">進捗</span>
                            <span className="text-foreground">{project.progress}%</span>
                          </div>
                          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className={cn("h-full rounded-full transition-all duration-1000 ease-out bg-gradient-to-r", project.color)}
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}

              {/* Add New Project Card */}
              <Link href="/projects/new" className="block h-full">
                <Card className="h-full bg-muted/30 border-dashed border-2 border-muted hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 cursor-pointer rounded-2xl flex flex-col items-center justify-center p-6 text-center group min-h-[200px]">
                  <div className="h-12 w-12 rounded-full bg-background border border-border flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-sm">
                    <Sparkles className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">新規プロジェクト</h3>
                  <p className="text-xs text-muted-foreground">新しい案件を開始する</p>
                </Card>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
