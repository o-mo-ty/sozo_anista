'use client'

import { AppLayout } from '@/components/app-layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
    Activity, Calendar, CheckCircle2, Edit2, FileText, Film,
    LayoutGrid, Link as LinkIcon, Loader2
} from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import { createClient } from '@/utils/supabase/client'
import { PageHeader } from '@/components/page-header'
import { PhaseNavigation } from '@/components/project/phase-navigation'

// Tabs
import { HearingTab } from '@/components/project/hearing-tab'
import { ScenarioTab } from '@/components/project/scenario-tab'
import { StoryboardTab } from '@/components/project/storyboard-tab'
import { VideoTab } from '@/components/project/video-tab'
import { ScheduleTab } from '@/components/project/schedule-tab'
import { LinksTab } from '@/components/project/links-tab'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type Project = {
    id: string
    title: string
    client_name: string
    status: string
    current_phase: number
    description?: string
    start_date?: string
    end_date?: string
    updated_at: string
}

export default function ProjectDetailPage() {
    const params = useParams()
    const projectId = params.id as string
    const supabase = createClient()

    const [project, setProject] = useState<Project | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [activePhase, setActivePhase] = useState<number>(1)

    useEffect(() => {
        const fetchProject = async () => {
            setIsLoading(true)
            const { data, error } = await supabase
                .from('projects')
                .select('*')
                .eq('id', projectId)
                .single()

            if (data) {
                // @ts-ignore
                setProject(data)
                // Set initial phase
                setActivePhase(data.current_phase || 1)
            } else if (error) {
                console.error('Error fetching project:', error)
            }
            setIsLoading(false)
        }
        fetchProject()
    }, [projectId])

    if (isLoading) {
        return (
            <AppLayout>
                <div className="h-full flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            </AppLayout>
        )
    }

    if (!project) {
        return (
            <AppLayout>
                <div className="text-center py-20">
                    <h2 className="text-xl font-semibold">プロジェクトが見つかりません</h2>
                </div>
            </AppLayout>
        )
    }

    const renderPhaseContent = () => {
        switch (activePhase) {
            case 1: // 立ち上げ (Launch) -> Info, Schedule, Links
                return (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Project Overview */}
                            <Card className="bg-card/50 border-border backdrop-blur-sm h-full">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 bg-primary/10 rounded-lg">
                                            <LayoutGrid className="h-4 w-4 text-primary" />
                                        </div>
                                        <CardTitle className="text-base font-medium">プロジェクト概要</CardTitle>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                                        <Edit2 className="h-4 w-4" />
                                    </Button>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground leading-relaxed min-h-[80px]">
                                        {project.description || 'プロジェクトの説明はありません。'}
                                    </p>
                                    <div className="mt-6 flex flex-col gap-3">
                                        <div className="p-3 rounded-lg bg-muted/50 border border-border flex justify-between items-center">
                                            <span className="text-xs text-muted-foreground">クライアント</span>
                                            <span className="font-medium text-sm">{project.client_name}</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="p-3 rounded-lg bg-muted/50 border border-border">
                                                <p className="text-xs text-muted-foreground mb-1">開始日</p>
                                                <p className="font-medium text-sm">{project.start_date || '未設定'}</p>
                                            </div>
                                            <div className="p-3 rounded-lg bg-muted/50 border border-border">
                                                <p className="text-xs text-muted-foreground mb-1">納期</p>
                                                <p className="font-medium text-sm">{project.end_date || '未設定'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Links Section */}
                            <Card className="bg-card/50 border-border backdrop-blur-sm h-full">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 bg-blue-500/10 rounded-lg">
                                            <LinkIcon className="h-4 w-4 text-blue-500" />
                                        </div>
                                        <CardTitle className="text-base font-medium">リンク集</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <LinksTab projectId={project.id} />
                                </CardContent>
                            </Card>
                        </div>

                        {/* Schedule Section */}
                        <div className="pt-4">
                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-muted-foreground" />
                                スケジュール
                            </h3>
                            <ScheduleTab projectId={project.id} />
                        </div>
                    </div>
                )
            case 2: // Hearing
                return <HearingTab projectId={project.id} />
            case 3: // Scenario
                return <ScenarioTab projectId={project.id} />
            case 4: // Text Storyboard (Combine with Scenario? or separate)
                // Currently reusing ScenarioTab or placeholder, or if Text Storyboard logic exists
                // Mock used ScenarioTab for 'scenario'.
                // Let's use simple placeholder or ScenarioTab
                return (
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-4">
                            <Badge variant="outline">字コンテ制作</Badge>
                            <span className="text-sm text-muted-foreground">シナリオを元に字コンテを作成します。</span>
                        </div>
                        <ScenarioTab projectId={project.id} />
                    </div>
                )
            case 5: // Storyboard
                return <StoryboardTab projectId={project.id} />
            case 6: // Video
                return <VideoTab projectId={project.id} />
            case 7: // Delivery
                return (
                    <div className="p-8 text-center border border-dashed border-border rounded-xl bg-muted/10">
                        <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-4" />
                        <h3 className="text-lg font-medium mb-2">納品フェーズ</h3>
                        <p className="text-muted-foreground">最終成果物の確認と納品を行います。</p>
                        <div className="mt-6">
                            <VideoTab projectId={project.id} />
                        </div>
                    </div>
                )
            default:
                return <div>Unknown Phase</div>
        }
    }

    return (
        <AppLayout>
            <div className="space-y-6 pb-20">
                {/* Header */}
                <div className="flex flex-col gap-6">
                    <PageHeader
                        title={project.title}
                        description={`${project.client_name} - 最終更新: ${new Date(project.updated_at).toLocaleDateString('ja-JP')}`}
                        backHref="/projects"
                    />

                    {/* Phase Navigation */}
                    <div className="bg-card/50 border border-border backdrop-blur-md rounded-xl p-1 shadow-sm sticky top-4 z-40">
                        <PhaseNavigation
                            currentPhase={activePhase}
                            onPhaseSelect={setActivePhase}
                            highestReachedPhase={project.current_phase}
                        />
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="min-h-[500px] transition-all duration-300">
                    {renderPhaseContent()}
                </div>
            </div>
        </AppLayout>
    )
}
