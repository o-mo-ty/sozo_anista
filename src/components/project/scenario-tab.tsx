'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Check, Edit2, Sparkles, Save } from 'lucide-react'
import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Label } from '@/components/ui/label'
import ReactMarkdown from 'react-markdown'
import remarkBreaks from 'remark-breaks'

// Mock data for scenarios (fallback)
const MOCK_SCENARIOS = [
    {
        id: 'option_a',
        title: 'SPARKSHOT Energy 構成案',
        content: `# 1. コンテ概要

**CM名**：SPARKSHOT Energy「一瞬で、全開。」
**制作時間**：15秒
**放送媒体**：TV/Web/SNS（16:9基準／9:16トリミング対応）

---

## ターゲットオーディエンス

**主要ターゲット**：18-29歳／男女／大学生・若手社会人・ゲーマー・クリエイター志向
**副次ターゲット**：30-39歳の忙しいビジネスパーソン、eスポーツ視聴者
**視聴環境**：スマホ縦持ち・SNS自動再生、通勤中イヤホン視聴、TV家内視聴
**感情的訴求点**：「今すぐスイッチが入る」期待感と高揚感`,
    },
    {
        id: 'option_b',
        title: 'エモーショナル & 雰囲気重視',
        content: '雨の夜。主人公はデスクで疲れ切っている。ふとエナジードリンクに目をやる。一口飲むと、雨が止み、朝日が昇る。彼は微笑み、新たな集中力で仕事に戻る。',
    },
    {
        id: 'option_c',
        title: '抽象的 & サイケデリック',
        content: '缶が開くと、カラフルな液体がドラゴンの姿に変わる。主人公はそのドラゴンに乗ってネオンのトンネルを抜ける。世界が色彩で爆発する。最後にロゴが表示される。',
    },
]

interface ScenarioTabProps {
    projectId: string
}

export function ScenarioTab({ projectId }: ScenarioTabProps) {
    const [selectedOption, setSelectedOption] = useState<string | null>(null)
    const [clientComment, setClientComment] = useState('')
    const [isEditing, setIsEditing] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [scenarios, setScenarios] = useState<any[]>(MOCK_SCENARIOS)
    const supabase = createClient()

    useEffect(() => {
        const loadData = async () => {
            if (!projectId) return
            setIsLoading(true)
            const { data, error } = await supabase
                .from('scenarios')
                .select('*')
                .eq('project_id', projectId)
                .single()

            if (data) {
                // Parse options if they are stored as JSON strings
                const options = [
                    data.option_a ? JSON.parse(data.option_a) : MOCK_SCENARIOS[0],
                    data.option_b ? JSON.parse(data.option_b) : MOCK_SCENARIOS[1],
                    data.option_c ? JSON.parse(data.option_c) : MOCK_SCENARIOS[2],
                ]
                // Ensure IDs are correct
                options[0].id = 'option_a'
                options[1].id = 'option_b'
                options[2].id = 'option_c'

                setScenarios(options)
                setSelectedOption(data.selected_option)
                setClientComment(data.client_comment || '')
            }
            setIsLoading(false)
        }
        loadData()
    }, [projectId])

    const handleSave = async () => {
        if (!selectedOption) {
            alert('シナリオを選択してください')
            return
        }
        setIsSaving(true)
        try {
            // Check if exists
            const { data: existing } = await supabase
                .from('scenarios')
                .select('id')
                .eq('project_id', projectId)
                .single()

            const payload = {
                project_id: projectId,
                selected_option: selectedOption,
                client_comment: clientComment,
                // For now, we just save the mock data as the options if they don't exist
                // In a real app, these would be generated and saved earlier
                option_a: JSON.stringify(scenarios[0]),
                option_b: JSON.stringify(scenarios[1]),
                option_c: JSON.stringify(scenarios[2]),
                updated_at: new Date().toISOString()
            }

            let error;
            if (existing) {
                const { error: updateError } = await supabase
                    .from('scenarios')
                    .update(payload)
                    .eq('project_id', projectId)
                error = updateError
            } else {
                const { error: insertError } = await supabase
                    .from('scenarios')
                    .insert(payload)
                error = insertError
            }

            if (error) throw error

            // Trigger Mock Text Storyboard Generation
            // In a real app, this would be a backend function triggered by the DB update
            const { data: existingScenes } = await supabase
                .from('scenes')
                .select('id')
                .eq('project_id', projectId)
                .limit(1)

            if (!existingScenes || existingScenes.length === 0) {
                const mockScenes = [
                    {
                        project_id: projectId,
                        scene_no: 1,
                        action: '主人公が路地裏を走る。息を切らしている。',
                        dialogue: '（ハァハァ……）',
                        duration: 3,
                        status: 'pending'
                    },
                    {
                        project_id: projectId,
                        scene_no: 2,
                        action: 'エナジードリンクを取り出し、一口飲む。',
                        dialogue: 'これさえあれば……！',
                        duration: 2,
                        status: 'pending'
                    },
                    {
                        project_id: projectId,
                        scene_no: 3,
                        action: '目が光り、猛スピードで壁を駆け上がる。',
                        dialogue: 'いくぞおおお！',
                        duration: 4,
                        status: 'pending'
                    }
                ]
                const { error: sceneError } = await supabase
                    .from('scenes')
                    .insert(mockScenes)

                if (sceneError) console.error('Error generating scenes:', sceneError)
            }

            alert('シナリオ選択を保存しました。字コンテが生成されました。')
        } catch (e) {
            console.error('Error saving scenario:', e)
            alert('保存に失敗しました')
        } finally {
            setIsSaving(false)
        }
    }

    // if (isLoading) {
    //     return <div className="text-center py-20 text-zinc-500">読み込み中...</div>
    // }

    return (
        <div className="space-y-6 pb-20 relative">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
                        シナリオ選択
                        {isLoading && (
                            <span className="text-sm font-normal text-muted-foreground ml-2 animate-pulse">
                                データ読み込み中...
                            </span>
                        )}
                    </h2>
                    <p className="text-muted-foreground">このプロジェクトに最適な方向性を選択してください。</p>
                </div>
                <div className="flex gap-2">
                    {/* Admin only controls would go here */}
                    <Button variant="outline" onClick={() => setIsEditing(!isEditing)} className="hidden">
                        <Edit2 className="mr-2 h-4 w-4" />
                        {isEditing ? '編集完了' : 'シナリオを編集'}
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {scenarios.map((scenario, index) => {
                    const isSelected = selectedOption === scenario.id
                    const optionLabel = `案 ${String.fromCharCode(65 + index)}` // 案 A, 案 B...

                    return (
                        <div
                            key={scenario.id}
                            onClick={() => setSelectedOption(scenario.id)}
                            className={`
                                group relative overflow-hidden rounded-xl border transition-all duration-300 cursor-pointer
                                ${isSelected
                                    ? 'border-primary/50 bg-primary/5 shadow-[0_0_40px_-10px_rgba(99,102,241,0.3)] scale-[1.02]'
                                    : 'border-border bg-card hover:bg-accent/50 hover:border-accent-foreground/10 hover:-translate-y-1'
                                }
                            `}
                        >
                            {/* Background Gradient Effect */}
                            <div className={`absolute inset-0 bg-gradient-to-br transition-opacity duration-500 ${isSelected ? 'from-primary/10 via-purple-500/5 to-transparent opacity-100' : 'from-muted/5 to-transparent opacity-0 group-hover:opacity-100'}`} />

                            {/* Selection Indicator */}
                            <div className={`absolute top-4 right-4 transition-all duration-300 ${isSelected ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
                                <div className="bg-primary text-primary-foreground p-1.5 rounded-full shadow-lg shadow-primary/40">
                                    <Check className="h-4 w-4" />
                                </div>
                            </div>

                            <div className="relative p-6 h-full flex flex-col">
                                <div className="mb-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className={`
                                            px-3 py-1 rounded-full text-xs font-bold tracking-wider
                                            ${isSelected
                                                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                                                : 'bg-muted text-muted-foreground group-hover:bg-muted/80 group-hover:text-foreground transition-colors'
                                            }
                                        `}>
                                            {optionLabel}
                                        </span>
                                    </div>
                                    <h3 className={`text-lg font-bold leading-snug transition-colors ${isSelected ? 'text-foreground' : 'text-foreground/80 group-hover:text-foreground'}`}>
                                        {scenario.title.split(':')[1] || scenario.title}
                                    </h3>
                                </div>

                                <div className="flex-1">
                                    <div className={`text-sm leading-relaxed transition-colors prose prose-sm max-w-none dark:prose-invert ${isSelected ? 'text-foreground/90' : 'text-muted-foreground group-hover:text-foreground/80'}`}>
                                        <ReactMarkdown remarkPlugins={[remarkBreaks]}>{scenario.content}</ReactMarkdown>
                                    </div>
                                </div>

                                <div className={`mt-6 pt-4 border-t transition-colors ${isSelected ? 'border-primary/20' : 'border-border'}`}>
                                    <div className={`text-xs font-medium flex items-center justify-center gap-2 transition-colors ${isSelected ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground/70'}`}>
                                        {isSelected ? (
                                            <span className="flex items-center gap-2">
                                                <Check className="h-4 w-4" />
                                                選択中
                                            </span>
                                        ) : (
                                            <span className="group-hover:text-foreground transition-colors">クリックして選択</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Selection & Comment Area */}
            <Card className="bg-card border-border mt-8">
                <CardHeader>
                    <CardTitle className="text-lg text-foreground">選択したシナリオへのコメント・要望</CardTitle>
                    <CardDescription>
                        選択した案について、修正したい点や具体的な要望があればご記入ください。
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Textarea
                        placeholder="例: 案Aの方向性で良いですが、最後のシーンはもう少し落ち着いた雰囲気にしたいです。"
                        value={clientComment}
                        onChange={(e) => setClientComment(e.target.value)}
                        className="min-h-[120px] bg-background/50 border-border"
                    />
                </CardContent>
                <CardFooter className="flex justify-end border-t border-border pt-6">
                    <Button
                        onClick={handleSave}
                        disabled={isSaving || !selectedOption}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 min-w-[200px] h-12 text-lg"
                    >
                        {isSaving ? (
                            <>
                                <Sparkles className="mr-2 h-5 w-5 animate-spin" />
                                保存中...
                            </>
                        ) : (
                            <>
                                <Save className="mr-2 h-5 w-5" />
                                決定して次へ
                            </>
                        )}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}
