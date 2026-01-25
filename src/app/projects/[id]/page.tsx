'use client'

import { AppLayout } from '@/components/app-layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    AlertCircle, ArrowLeft, ArrowRight, Calendar, CheckCircle2, Clock,
    Edit2, FileEdit, FileText, Film, LayoutGrid, Link as LinkIcon,
    MoreHorizontal, Send, Activity
} from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { ScenarioTab } from '@/components/project/scenario-tab'
import { StoryboardTab } from '@/components/project/storyboard-tab'
import { HearingTab } from '@/components/project/hearing-tab'
import { ProjectProgressStepper, STEPS } from '@/components/project/project-progress-stepper'
import { PageHeader } from '@/components/page-header'
import { ScheduleTab } from '@/components/project/schedule-tab'
import { LinksTab } from '@/components/project/links-tab'
import { VideoTab } from '@/components/project/video-tab'

// Mock data for development
const MOCK_PROJECT = {
    id: '1',
    title: '株式会社 ○○ エナジードリンクのPRアニメ動画制作',
    client_name: 'Client A',
    status: 'review', // 'production', 'review', 'completed'
    current_phase: 2, // 1: Initial, 2: Hearing, 3: Scenario, 4: Text Storyboard, 5: Storyboard & Character Design, 6: Production, 7: Final Review, 8: Completed
    description: '新しいエナジードリンクの15秒アニメCM。',
    updated_at: '2023-10-26T10:00:00Z',
}

export default function ProjectDetailPage() {
    const params = useParams()
    const [activeTab, setActiveTab] = useState('overview')

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">完了</Badge>
            case 'review':
                return <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20">クライアント様確認中</Badge>
            case 'production':
                return <Badge className="bg-indigo-500/10 text-indigo-600 border-indigo-500/20">制作チーム対応中</Badge>
            default:
                return <Badge variant="outline" className="text-muted-foreground border-border">準備中</Badge>
        }
    }

    const currentStep = STEPS.find(s => s.id === MOCK_PROJECT.current_phase)

    return (
        <AppLayout>
            <PageHeader
                title={
                    <>
                        {MOCK_PROJECT.title}
                        {getStatusBadge(MOCK_PROJECT.status)}
                    </>
                }
                backHref="/"
            />

            <Card className="bg-card/50 border-border backdrop-blur-sm mb-6">
                <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Activity className="h-5 w-5 text-indigo-500" />
                            進捗状況
                        </CardTitle>

                    </div>
                </CardHeader>
                <CardContent>
                    <div className="mt-2">
                        <ProjectProgressStepper currentPhase={MOCK_PROJECT.current_phase} />
                    </div>
                </CardContent>
            </Card>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList className="bg-muted/50 border border-border p-1 backdrop-blur-sm">
                    <TabsTrigger value="overview" className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                        <LayoutGrid className="mr-2 h-4 w-4" />
                        概要
                    </TabsTrigger>
                    <TabsTrigger value="schedule" className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                        <Calendar className="mr-2 h-4 w-4" />
                        スケジュール
                    </TabsTrigger>
                    <TabsTrigger value="hearing" className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        ヒアリング
                    </TabsTrigger>
                    <TabsTrigger value="scenario" className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                        <FileText className="mr-2 h-4 w-4" />
                        シナリオ
                    </TabsTrigger>
                    <TabsTrigger value="storyboard" className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                        <Film className="mr-2 h-4 w-4" />
                        ストーリーボード
                    </TabsTrigger>
                    <TabsTrigger value="video" className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                        <Film className="mr-2 h-4 w-4" />
                        ラフビデオ
                    </TabsTrigger>
                    <TabsTrigger value="links" className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                        <LinkIcon className="mr-2 h-4 w-4" />
                        リンク集
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                    <div className="space-y-6">

                        <Card className="bg-card/50 border-border backdrop-blur-sm">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle>プロジェクト詳細</CardTitle>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                                    <Edit2 className="h-4 w-4" />
                                </Button>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground leading-relaxed">
                                    {MOCK_PROJECT.description}
                                </p>
                                <div className="mt-6 grid grid-cols-2 gap-4">
                                    <div className="col-span-2 p-4 rounded-lg bg-background/50 border border-border">
                                        <p className="text-xs text-muted-foreground mb-1">クライアント</p>
                                        <p className="font-medium">{MOCK_PROJECT.client_name}</p>
                                    </div>
                                    <div className="p-4 rounded-lg bg-background/50 border border-border">
                                        <p className="text-xs text-muted-foreground mb-1">開始日</p>
                                        <p className="font-medium">2025年11月24日</p>
                                    </div>
                                    <div className="p-4 rounded-lg bg-background/50 border border-border">
                                        <p className="text-xs text-muted-foreground mb-1">納期</p>
                                        <p className="font-medium">2025年12月10日</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="schedule">
                    <ScheduleTab projectId={MOCK_PROJECT.id} />
                </TabsContent>

                <TabsContent value="hearing">
                    <HearingTab projectId={MOCK_PROJECT.id} />
                </TabsContent>

                <TabsContent value="scenario">
                    <ScenarioTab projectId={MOCK_PROJECT.id} />
                </TabsContent>

                <TabsContent value="storyboard">
                    <StoryboardTab projectId={MOCK_PROJECT.id} />
                </TabsContent>

                <TabsContent value="video">
                    <VideoTab projectId={MOCK_PROJECT.id} />
                </TabsContent>



                <TabsContent value="links">
                    <LinksTab projectId={MOCK_PROJECT.id} />
                </TabsContent>
            </Tabs>
        </AppLayout>
    )
}
