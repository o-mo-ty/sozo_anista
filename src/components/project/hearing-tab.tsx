'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Instagram, Save, Sparkles, Youtube } from 'lucide-react'
import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'


interface HearingTabProps {
    projectId: string
}

const TikTokIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
        <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-5.201 1.743l-.002-.001.002.001a2.895 2.895 0 0 1 3.183-4.51v-3.5a6.329 6.329 0 0 0-5.394 10.692 6.33 6.33 0 0 0 10.857-4.424V8.687a8.182 8.182 0 0 0 4.773 1.526V6.79a4.831 4.831 0 0 1-1.003-.104z" />
    </svg>
)

export function HearingTab({ projectId }: HearingTabProps) {
    const [isSaving, setIsSaving] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const supabase = createClient()
    const [formData, setFormData] = useState({
        // 1. プロジェクト概要
        title: '',
        purpose: '',
        purposeCustom: '',
        aspectRatio: '',
        targetAge: '',
        targetGender: '',
        viewingHabit: '',
        device: '',

        length: '',
        lengthCustom: '',
        // 2. コンセプト・メッセージ
        message: '',
        keywords: '',
        hook: '',
        emotionFlow: '',
        emotionFlowCustom: '',
        finalEmotion: '',
        climaxMessage: '',
        conceptNotes: '',
        // 3. 参考・競合分析
        referenceUrls: '',
        avoidExpressions: '',
        differentiation: '',
        usp: '',
        // 4. ビジュアル・技術仕様
        animationStyle: '',
        animationStyleCustom: '',
        characterDesign: '',
        characterDesignCustom: '',
        brandColor: '',
        speed: '',
        narration: '',
        narrationCustom: '',
        voiceTone: '',
        voiceToneCustom: '',
        subtitles: '',
        bgm: '',
        bgmCustom: '',
        sfx: '',
        forbiddenVisuals: '',
        // 5. プラットフォーム戦略
        platform: '',
        postStrategy: '',
        hashtagStrategy: '',
        postTime: '',
        platformOptimization: '',
        // 6. 視聴者行動設計
        action: '',
        actionCustom: '',
        commentReaction: '',
        linkGuidance: '',
        cta: '',
        // 7. ブランディング・権利
        logoUsage: '',
        characterUsage: '',
        trademarkNotes: '',
        secondaryUse: '',
        // 8. 制作・納期
        budget: '',
        deadline: '',
        revisionLimit: '',
        checkTiming: '',
        format: '',
        formatCustom: '',
        assets: '',
        // 9. AI利用・権利関係
        aiDisclosure: '',
        dataConstraints: '',
        ownership: '',
        compliance: '',
        // 10. その他
        otherNotes: '',
        expectations: '',
        expectationsCustom: '',
    })

    useEffect(() => {
        const loadData = async () => {
            if (!projectId) return
            setIsLoading(true)
            const { data, error } = await supabase
                .from('hearing_sheets')
                .select('responses')
                .eq('project_id', projectId)
                .single()

            if (data && data.responses) {
                const responses = data.responses
                const newState = { ...responses }

                // Helper to handle custom fields
                const handleCustomField = (key: string, validValues: string[]) => {
                    const value = responses[key]
                    if (value && !validValues.includes(value)) {
                        newState[key + 'Custom'] = value
                        newState[key] = 'other'
                    }
                }

                // Handle length
                handleCustomField('length', ['15', '30', '45', '60'])

                // Handle other fields with 'other' option
                // Note: We need to know the valid values for each field to distinguish "other" selection vs custom text
                // But since we store the custom text directly in the field, if it's not one of the predefined keys, it's custom.
                // However, the Select component expects specific values (e.g. 'ad_web', 'sns_organic').
                // So if the loaded value is not in the list, we assume it's a custom value (previously entered as 'other').

                const fieldOptions: Record<string, string[]> = {
                    purpose: ['ad_web', 'sns_organic', 'presentation', 'training', 'event', 'website', 'brand_awareness', 'product_intro', 'recruit', 'engagement', 'viral'],
                    emotionFlow: ['problem_solution', 'surprise_empathy', 'interest_action', 'story_emotion'],
                    animationStyle: ['2d_hand', '2d_digital', '3d', 'motion_graphics', 'vfx'],
                    characterDesign: ['simple', 'real', 'cute', 'cool'],
                    narration: ['male', 'female', 'none'],
                    voiceTone: ['20s_bright', '30s_calm', '40s_deep', 'child'],
                    bgm: ['pop', 'rock', 'classic', 'electronic', 'acoustic', 'emotional', 'energetic'],
                    action: ['like', 'share', 'follow', 'comment', 'visit', 'purchase'],
                    format: ['mp4', 'mov', 'both'],
                    expectations: ['quality', 'speed', 'communication', 'price', 'track_record']
                }

                Object.entries(fieldOptions).forEach(([key, options]) => {
                    handleCustomField(key, options)
                })

                setFormData(prev => ({
                    ...prev,
                    ...newState
                }))
            }
            setIsLoading(false)
        }
        loadData()
    }, [projectId])

    const handleChange = (key: string, value: string) => {
        setFormData(prev => ({ ...prev, [key]: value }))
    }

    const handleSave = async () => {
        setIsSaving(true)
        try {
            // Prepare data to save
            const dataToSave = { ...formData }

            // Handle custom length
            if (dataToSave.length === 'other') {
                dataToSave.length = dataToSave.lengthCustom || 'その他'
            }
            delete (dataToSave as any).lengthCustom

            // Handle other custom fields
            const customFields = [
                'purpose', 'emotionFlow', 'animationStyle', 'characterDesign',
                'narration', 'voiceTone', 'bgm', 'action', 'format', 'expectations'
            ]

            customFields.forEach(key => {
                if (dataToSave[key as keyof typeof dataToSave] === 'other') {
                    // @ts-ignore
                    dataToSave[key] = dataToSave[key + 'Custom'] || 'その他'
                }
                // @ts-ignore
                delete dataToSave[key + 'Custom']
            })

            // Check if exists
            const { data: existing } = await supabase
                .from('hearing_sheets')
                .select('id')
                .eq('project_id', projectId)
                .single()

            let error;
            if (existing) {
                const { error: updateError } = await supabase
                    .from('hearing_sheets')
                    .update({
                        responses: dataToSave,
                        updated_at: new Date().toISOString()
                    })
                    .eq('project_id', projectId)
                error = updateError
            } else {
                const { error: insertError } = await supabase
                    .from('hearing_sheets')
                    .insert({
                        project_id: projectId,
                        responses: dataToSave,
                        status: 'draft'
                    })
                error = insertError
            }

            if (error) throw error
            alert('保存しました')
        } catch (e) {
            console.error('Error saving hearing sheet:', e)
            alert('保存に失敗しました')
        } finally {
            setIsSaving(false)
        }
    }

    // if (isLoading) {
    //     return <div className="text-center py-20 text-zinc-500">読み込み中...</div>
    // }

    return (
        <div className="space-y-8 pb-20 relative">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                        <Sparkles className="h-6 w-6 text-primary" />
                        ヒアリングシート
                        {isLoading && (
                            <span className="text-sm font-normal text-muted-foreground ml-2 animate-pulse">
                                データ読み込み中...
                            </span>
                        )}
                    </h2>
                    <p className="text-muted-foreground mt-1">
                        プロジェクトの要件を詳細に定義します。全10セクション。
                    </p>
                </div>
                <Button
                    onClick={handleSave}
                    disabled={isSaving || isLoading}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20"
                >
                    {isSaving ? (
                        <>保存中...</>
                    ) : (
                        <>
                            <Save className="mr-2 h-4 w-4" />
                            保存する
                        </>
                    )}
                </Button>
            </div>

            {/* 1. プロジェクト概要 */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-lg text-primary">1. プロジェクト概要</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2 md:col-span-2">
                        <Label>動画のタイトル</Label>
                        <Input placeholder="制作する動画のタイトル" value={formData.title} onChange={(e) => handleChange('title', e.target.value)} className="bg-background/50 border-border" />
                    </div>
                    <div className="space-y-2">
                        <Label>目的・用途</Label>
                        <Select value={formData.purpose} onValueChange={(v) => handleChange('purpose', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ad_web">Web/SNS広告 (認知拡大・獲得)</SelectItem>
                                <SelectItem value="sns_organic">SNS運用 (ファン獲得・エンゲージメント)</SelectItem>
                                <SelectItem value="presentation">プレゼンテーション・営業資料</SelectItem>
                                <SelectItem value="training">社内研修・マニュアル</SelectItem>
                                <SelectItem value="event">イベント・展示会・サイネージ</SelectItem>
                                <SelectItem value="website">Webサイト・LP掲載</SelectItem>
                                <SelectItem value="brand_awareness">ブランドイメージ向上 (ブランディング)</SelectItem>
                                <SelectItem value="product_intro">商品・サービス紹介 (理解促進)</SelectItem>
                                <SelectItem value="recruit">採用・リクルート (会社紹介)</SelectItem>
                                <SelectItem value="engagement">顧客ロイヤリティ向上</SelectItem>
                                <SelectItem value="viral">話題化・拡散狙い (バイラル)</SelectItem>
                                <SelectItem value="other">その他</SelectItem>
                            </SelectContent>
                        </Select>
                        {formData.purpose === 'other' && (
                            <Input
                                placeholder="具体的な目的を入力してください"
                                value={formData.purposeCustom || ''}
                                onChange={(e) => handleChange('purposeCustom', e.target.value)}
                                className="bg-background/50 border-border mt-2"
                            />
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label>公開予定媒体（アスペクト比）</Label>
                        <Select value={formData.aspectRatio} onValueChange={(v) => handleChange('aspectRatio', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="16:9">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium">16:9</span>
                                        <span className="text-muted-foreground text-xs bg-muted px-1.5 py-0.5 rounded">横動画</span>
                                        <span className="text-muted-foreground">（</span>
                                        <Youtube className="h-4 w-4 text-[#FF0000]" />
                                        <span className="text-muted-foreground">YouTube、Webサイト等）</span>
                                    </div>
                                </SelectItem>
                                <SelectItem value="9:16">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium">9:16</span>
                                        <span className="text-muted-foreground text-xs bg-muted px-1.5 py-0.5 rounded">縦動画</span>
                                        <span className="text-muted-foreground">（</span>
                                        <TikTokIcon className="h-4 w-4 text-foreground" />
                                        <Instagram className="h-4 w-4 text-[#E1306C]" />
                                        <span className="text-muted-foreground">TikTok、リール、Shorts等）</span>
                                    </div>
                                </SelectItem>
                                <SelectItem value="1:1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium">1:1</span>
                                        <span className="text-muted-foreground text-xs bg-muted px-1.5 py-0.5 rounded">正方形</span>
                                        <span className="text-muted-foreground">（</span>
                                        <Instagram className="h-4 w-4 text-[#E1306C]" />
                                        <span className="text-muted-foreground">フィード投稿等）</span>
                                    </div>
                                </SelectItem>
                                <SelectItem value="4:5">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium">4:5</span>
                                        <span className="text-muted-foreground text-xs bg-muted px-1.5 py-0.5 rounded">縦長</span>
                                        <span className="text-muted-foreground">（</span>
                                        <Instagram className="h-4 w-4 text-[#E1306C]" />
                                        <span className="text-muted-foreground">フィード投稿等）</span>
                                    </div>
                                </SelectItem>

                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>ターゲット年齢層</Label>
                        <Select value={formData.targetAge} onValueChange={(v) => handleChange('targetAge', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="10s">10代</SelectItem>
                                <SelectItem value="20s_early">20代前半</SelectItem>
                                <SelectItem value="20s_late">20代後半</SelectItem>
                                <SelectItem value="30s">30代</SelectItem>
                                <SelectItem value="40s_plus">40代以上</SelectItem>
                                <SelectItem value="wide">幅広い年齢層</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>ターゲット性別</Label>
                        <Select value={formData.targetGender} onValueChange={(v) => handleChange('targetGender', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="male">男性</SelectItem>
                                <SelectItem value="female">女性</SelectItem>
                                <SelectItem value="any">問わない</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>想定視聴シチュエーション</Label>
                        <Select value={formData.viewingHabit} onValueChange={(v) => handleChange('viewingHabit', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="morning">通勤・通学中の隙間時間</SelectItem>
                                <SelectItem value="lunch">昼休み・休憩中</SelectItem>
                                <SelectItem value="night">帰宅後のリラックスタイム</SelectItem>
                                <SelectItem value="bedtime">就寝前のダラダラ見</SelectItem>
                                <SelectItem value="work">業務中・デスクワーク中</SelectItem>
                                <SelectItem value="event">イベント会場・店頭など</SelectItem>
                                <SelectItem value="any">特に指定なし</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>主な視聴デバイス</Label>
                        <Select value={formData.device} onValueChange={(v) => handleChange('device', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="mobile">スマートフォン (縦持ち・手軽さ重視)</SelectItem>
                                <SelectItem value="tablet_mix">タブレット・PC (じっくり視聴)</SelectItem>
                                <SelectItem value="pc_mix">PC・ビジネス環境 (オフィス等)</SelectItem>
                                <SelectItem value="tv">テレビ (リビングでの視聴)</SelectItem>
                                <SelectItem value="any">特に指定なし</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>希望の長さ</Label>
                        <div className="flex gap-2 items-center">
                            <Select value={formData.length} onValueChange={(v) => handleChange('length', v)}>
                                <SelectTrigger className="bg-background/50 border-border w-[180px]"><SelectValue placeholder="選択してください" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="15">15秒</SelectItem>
                                    <SelectItem value="30">30秒</SelectItem>
                                    <SelectItem value="45">45秒</SelectItem>
                                    <SelectItem value="60">60秒</SelectItem>
                                    <SelectItem value="other">その他 (秒数指定)</SelectItem>
                                </SelectContent>
                            </Select>
                            {formData.length === 'other' && (
                                <div className="flex items-center gap-2 flex-1">
                                    <Input
                                        type="number"
                                        placeholder="90"
                                        value={formData.lengthCustom || ''}
                                        onChange={(e) => handleChange('lengthCustom', e.target.value)}
                                        className="bg-background/50 border-border"
                                        min="1"
                                    />
                                    <span className="text-muted-foreground text-sm whitespace-nowrap">秒</span>
                                </div>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* 2. コンセプト・メッセージ */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-lg text-primary">2. コンセプト・メッセージ</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>伝えたいメッセージやストーリー</Label>
                        <Textarea
                            placeholder="例: この商品は、忙しい朝でも手軽に栄養が取れることを伝えたい。主人公が商品を使って笑顔になるストーリー。"
                            value={formData.message}
                            onChange={(e) => handleChange('message', e.target.value)}
                            className="bg-background/50 border-border min-h-[80px]"
                        />
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>追加したいキーワードやテーマ</Label>
                            <Input
                                placeholder="例: 時短, 健康, 美味しい, スタイリッシュ"
                                value={formData.keywords}
                                onChange={(e) => handleChange('keywords', e.target.value)}
                                className="bg-background/50 border-border"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>フック要素（最初の3秒）の要望</Label>
                            <Input
                                placeholder="例: 冒頭で「朝ごはん、諦めていませんか？」と問いかける"
                                value={formData.hook}
                                onChange={(e) => handleChange('hook', e.target.value)}
                                className="bg-background/50 border-border"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>想定している感情の流れ</Label>
                            <Select value={formData.emotionFlow} onValueChange={(v) => handleChange('emotionFlow', v)}>
                                <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="problem_solution">課題提起 (悩み) → 解決策提示 → 納得・安心</SelectItem>
                                    <SelectItem value="surprise_empathy">驚き (インパクト) → 共感 → 好きになる</SelectItem>
                                    <SelectItem value="interest_action">興味付け → 詳細説明 → 欲しい・行きたい (行動)</SelectItem>
                                    <SelectItem value="story_emotion">物語への没入 → 感動・高揚感 → 余韻</SelectItem>
                                    <SelectItem value="other">その他</SelectItem>
                                </SelectContent>
                            </Select>
                            {formData.emotionFlow === 'other' && (
                                <Input
                                    placeholder="具体的な感情の流れを入力してください"
                                    value={formData.emotionFlowCustom || ''}
                                    onChange={(e) => handleChange('emotionFlowCustom', e.target.value)}
                                    className="bg-background/50 border-border mt-2"
                                />
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label>視聴者に最終的に感じてほしい感情</Label>
                            <Input
                                placeholder="例: 「これなら私にもできそう」という期待感"
                                value={formData.finalEmotion}
                                onChange={(e) => handleChange('finalEmotion', e.target.value)}
                                className="bg-background/50 border-border"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>クライマックスで最も伝えたいメッセージ</Label>
                        <Input
                            placeholder="例: 今すぐ始めよう、〇〇生活"
                            value={formData.climaxMessage}
                            onChange={(e) => handleChange('climaxMessage', e.target.value)}
                            className="bg-background/50 border-border"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>このセクションについて（備考）</Label>
                        <Input placeholder="例：コンセプトはお任せ" value={formData.conceptNotes} onChange={(e) => handleChange('conceptNotes', e.target.value)} className="bg-background/50 border-border" />
                    </div>
                </CardContent>
            </Card>

            {/* 3. 参考・競合分析 */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-lg text-primary">3. 参考・競合分析</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>参考にしたい類似動画（3-5本のURL）</Label>
                        <Textarea
                            placeholder="例: https://youtube.com/watch?v=..., https://instagram.com/p/..."
                            value={formData.referenceUrls}
                            onChange={(e) => handleChange('referenceUrls', e.target.value)}
                            className="bg-background/50 border-border"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>絶対に避けたい表現や演出</Label>
                        <Input
                            placeholder="例: 暴力的な表現、過度に派手な演出、競合他社を貶めるような表現"
                            value={formData.avoidExpressions}
                            onChange={(e) => handleChange('avoidExpressions', e.target.value)}
                            className="bg-background/50 border-border"
                        />
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>競合他社との差別化ポイント</Label>
                            <Input
                                placeholder="例: 他社よりも親しみやすいキャラクター、分かりやすい解説"
                                value={formData.differentiation}
                                onChange={(e) => handleChange('differentiation', e.target.value)}
                                className="bg-background/50 border-border"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>ブランドの独自性・強み (USP)</Label>
                            <Input
                                placeholder="例: 業界No.1のシェア、創業100年の信頼、特許技術"
                                value={formData.usp}
                                onChange={(e) => handleChange('usp', e.target.value)}
                                className="bg-background/50 border-border"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* 4. ビジュアル・技術仕様 */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-lg text-primary">4. ビジュアル・技術仕様</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label>アニメーションスタイル</Label>
                        <Select value={formData.animationStyle} onValueChange={(v) => handleChange('animationStyle', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="2d_hand">2D手描き風 (温かみ・親しみ)</SelectItem>
                                <SelectItem value="2d_digital">2Dデジタル (クリア・現代的)</SelectItem>
                                <SelectItem value="3d">3D (立体的・リッチ)</SelectItem>
                                <SelectItem value="motion_graphics">モーショングラフィックス (図形・文字の動き)</SelectItem>
                                <SelectItem value="vfx">実写合成 (実写 + アニメ)</SelectItem>
                                <SelectItem value="other">その他</SelectItem>
                            </SelectContent>
                        </Select>
                        {formData.animationStyle === 'other' && (
                            <Input
                                placeholder="具体的なスタイルを入力してください"
                                value={formData.animationStyleCustom || ''}
                                onChange={(e) => handleChange('animationStyleCustom', e.target.value)}
                                className="bg-background/50 border-border mt-2"
                            />
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label>キャラクターデザイン</Label>
                        <Select value={formData.characterDesign} onValueChange={(v) => handleChange('characterDesign', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="simple">シンプル</SelectItem>
                                <SelectItem value="real">リアル</SelectItem>
                                <SelectItem value="cute">可愛い系</SelectItem>
                                <SelectItem value="cool">クール系</SelectItem>
                                <SelectItem value="other">その他</SelectItem>
                            </SelectContent>
                        </Select>
                        {formData.characterDesign === 'other' && (
                            <Input
                                placeholder="具体的なデザインを入力してください"
                                value={formData.characterDesignCustom || ''}
                                onChange={(e) => handleChange('characterDesignCustom', e.target.value)}
                                className="bg-background/50 border-border mt-2"
                            />
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label>メインカラー・ブランドカラー</Label>
                        <Input
                            placeholder="例: メインは青(#0000FF)、アクセントに黄色"
                            value={formData.brandColor}
                            onChange={(e) => handleChange('brandColor', e.target.value)}
                            className="bg-background/50 border-border"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>アニメーションの速度感</Label>
                        <Select value={formData.speed} onValueChange={(v) => handleChange('speed', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="speedy">スピーディ</SelectItem>
                                <SelectItem value="standard">標準的</SelectItem>
                                <SelectItem value="slow">ゆっくり</SelectItem>
                                <SelectItem value="variable">場面により変化</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>ナレーション</Label>
                        <Select value={formData.narration} onValueChange={(v) => handleChange('narration', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="male">男性</SelectItem>
                                <SelectItem value="female">女性</SelectItem>
                                <SelectItem value="none">不要</SelectItem>
                                <SelectItem value="other">その他</SelectItem>
                            </SelectContent>
                        </Select>
                        {formData.narration === 'other' && (
                            <Input
                                placeholder="具体的な要望を入力してください"
                                value={formData.narrationCustom || ''}
                                onChange={(e) => handleChange('narrationCustom', e.target.value)}
                                className="bg-background/50 border-border mt-2"
                            />
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label>ナレーション声優の年齢・トーン</Label>
                        <Select value={formData.voiceTone} onValueChange={(v) => handleChange('voiceTone', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="20s_bright">20代・明るく元気</SelectItem>
                                <SelectItem value="30s_calm">30代・落ち着いた信頼感</SelectItem>
                                <SelectItem value="40s_deep">40代以上・重厚で説得力あり</SelectItem>
                                <SelectItem value="child">子供・可愛らしい</SelectItem>
                                <SelectItem value="other">その他</SelectItem>
                            </SelectContent>
                        </Select>
                        {formData.voiceTone === 'other' && (
                            <Input
                                placeholder="具体的なトーンを入力してください"
                                value={formData.voiceToneCustom || ''}
                                onChange={(e) => handleChange('voiceToneCustom', e.target.value)}
                                className="bg-background/50 border-border mt-2"
                            />
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label>字幕・テキストオーバーレイ</Label>
                        <Select value={formData.subtitles} onValueChange={(v) => handleChange('subtitles', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="jp_only">日本語のみ</SelectItem>
                                <SelectItem value="en_mix">英語併記</SelectItem>
                                <SelectItem value="multi">多言語対応</SelectItem>
                                <SelectItem value="none">不要</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>BGMのジャンル・雰囲気</Label>
                        <Select value={formData.bgm} onValueChange={(v) => handleChange('bgm', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="pop">ポップ (明るい・楽しい)</SelectItem>
                                <SelectItem value="rock">ロック (激しい・疾走感)</SelectItem>
                                <SelectItem value="classic">クラシック (優雅・格調高い)</SelectItem>
                                <SelectItem value="electronic">エレクトロニック (先進的・クール)</SelectItem>
                                <SelectItem value="acoustic">アコースティック (自然・穏やか)</SelectItem>
                                <SelectItem value="emotional">エモーショナル (感動的)</SelectItem>
                                <SelectItem value="energetic">エネルギッシュ (力強い)</SelectItem>
                                <SelectItem value="other">その他</SelectItem>
                            </SelectContent>
                        </Select>
                        {formData.bgm === 'other' && (
                            <Input
                                placeholder="具体的なジャンルや雰囲気を入力してください"
                                value={formData.bgmCustom || ''}
                                onChange={(e) => handleChange('bgmCustom', e.target.value)}
                                className="bg-background/50 border-border mt-2"
                            />
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label>効果音</Label>
                        <Select value={formData.sfx} onValueChange={(v) => handleChange('sfx', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="heavy">多用</SelectItem>
                                <SelectItem value="standard">標準的</SelectItem>
                                <SelectItem value="minimal">最小限</SelectItem>
                                <SelectItem value="none">不要</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>使用禁止な色彩・デザイン要素</Label>
                        <Input
                            placeholder="例: 暗い色使い、実際の人物の写真、赤色は警告色なのでNG"
                            value={formData.forbiddenVisuals}
                            onChange={(e) => handleChange('forbiddenVisuals', e.target.value)}
                            className="bg-background/50 border-border"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* 5. プラットフォーム戦略 */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-lg text-primary">5. プラットフォーム戦略</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label>最初に投稿するプラットフォーム</Label>
                        <Select value={formData.platform} onValueChange={(v) => handleChange('platform', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="youtube">YouTube</SelectItem>
                                <SelectItem value="tiktok">TikTok</SelectItem>
                                <SelectItem value="instagram">Instagram</SelectItem>
                                <SelectItem value="twitter">Twitter</SelectItem>
                                <SelectItem value="facebook">Facebook</SelectItem>
                                <SelectItem value="multi">複数同時</SelectItem>
                                <SelectItem value="undecided">未定</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>投稿戦略</Label>
                        <Select value={formData.postStrategy} onValueChange={(v) => handleChange('postStrategy', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="simultaneous">同時投稿 (一斉公開)</SelectItem>
                                <SelectItem value="sequential">順次投稿 (プラットフォームごとに時期をずらす)</SelectItem>
                                <SelectItem value="single">一つのプラットフォームのみ</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>ハッシュタグ戦略</Label>
                        <Select value={formData.hashtagStrategy} onValueChange={(v) => handleChange('hashtagStrategy', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="important">重要視する</SelectItem>
                                <SelectItem value="standard">標準的</SelectItem>
                                <SelectItem value="none">特に考慮不要</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>投稿時間帯の考慮</Label>
                        <Select value={formData.postTime} onValueChange={(v) => handleChange('postTime', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="morning">朝</SelectItem>
                                <SelectItem value="lunch">昼</SelectItem>
                                <SelectItem value="night">夜</SelectItem>
                                <SelectItem value="midnight">深夜</SelectItem>
                                <SelectItem value="none">特に考慮不要</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>プラットフォーム別の最適化</Label>
                        <Select value={formData.platformOptimization} onValueChange={(v) => handleChange('platformOptimization', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="required">必要</SelectItem>
                                <SelectItem value="standard">標準対応</SelectItem>
                                <SelectItem value="none">不要</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* 6. 視聴者行動設計 */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-lg text-primary">6. 視聴者行動設計</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label>視聴後に期待するアクション</Label>
                        <Select value={formData.action} onValueChange={(v) => handleChange('action', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="like">いいね (共感)</SelectItem>
                                <SelectItem value="share">シェア (拡散)</SelectItem>
                                <SelectItem value="follow">フォロー (継続視聴)</SelectItem>
                                <SelectItem value="comment">コメント (ファン化)</SelectItem>
                                <SelectItem value="visit">サイト訪問 (詳細確認)</SelectItem>
                                <SelectItem value="purchase">商品購入 (コンバージョン)</SelectItem>
                                <SelectItem value="other">その他</SelectItem>
                            </SelectContent>
                        </Select>
                        {formData.action === 'other' && (
                            <Input
                                placeholder="具体的なアクションを入力してください"
                                value={formData.actionCustom || ''}
                                onChange={(e) => handleChange('actionCustom', e.target.value)}
                                className="bg-background/50 border-border mt-2"
                            />
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label>コメント欄で期待する反応</Label>
                        <Select value={formData.commentReaction} onValueChange={(v) => handleChange('commentReaction', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="question">質問</SelectItem>
                                <SelectItem value="impression">感想</SelectItem>
                                <SelectItem value="experience">体験談共有</SelectItem>
                                <SelectItem value="discussion">議論</SelectItem>
                                <SelectItem value="none">特に期待なし</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>関連動画への誘導</Label>
                        <Select value={formData.linkGuidance} onValueChange={(v) => handleChange('linkGuidance', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="required">必要</SelectItem>
                                <SelectItem value="none">不要</SelectItem>
                                <SelectItem value="considering">検討中</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>CTA（コールトゥアクション）</Label>
                        <Select value={formData.cta} onValueChange={(v) => handleChange('cta', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="clear">明確に入れる</SelectItem>
                                <SelectItem value="subtle">さりげなく入れる</SelectItem>
                                <SelectItem value="none">不要</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* 7. ブランディング・権利 */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-lg text-primary">7. ブランディング・権利</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label>ロゴ・ブランドカラーの使用</Label>
                        <Select value={formData.logoUsage} onValueChange={(v) => handleChange('logoUsage', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="required">必須</SelectItem>
                                <SelectItem value="preferred">希望</SelectItem>
                                <SelectItem value="none">不要</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>既存キャラクター・マスコット</Label>
                        <Select value={formData.characterUsage} onValueChange={(v) => handleChange('characterUsage', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="use">使用する</SelectItem>
                                <SelectItem value="no_use">使用しない</SelectItem>
                                <SelectItem value="create">新規作成</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>商標・権利関係の注意事項</Label>
                        <Input
                            placeholder="例: 商品名には必ず®をつける、他社キャラクターの映り込みNG"
                            value={formData.trademarkNotes}
                            onChange={(e) => handleChange('trademarkNotes', e.target.value)}
                            className="bg-background/50 border-border"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>二次利用・転用の可能性</Label>
                        <Select value={formData.secondaryUse} onValueChange={(v) => handleChange('secondaryUse', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="yes">あり</SelectItem>
                                <SelectItem value="no">なし</SelectItem>
                                <SelectItem value="undecided">未定</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* 8. 制作・納期 */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-lg text-primary">8. 制作・納期</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label>予算</Label>
                        <Select value={formData.budget} onValueChange={(v) => handleChange('budget', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="under_50">50万円以下</SelectItem>
                                <SelectItem value="50_100">50-100万円</SelectItem>
                                <SelectItem value="100_200">100-200万円</SelectItem>
                                <SelectItem value="over_200">200万円以上</SelectItem>
                                <SelectItem value="consult">要相談</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>希望納期</Label>
                        <Select value={formData.deadline} onValueChange={(v) => handleChange('deadline', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="1week">1週間以内</SelectItem>
                                <SelectItem value="2weeks">2週間以内</SelectItem>
                                <SelectItem value="1month">1ヶ月以内</SelectItem>
                                <SelectItem value="2months">2ヶ月以内</SelectItem>
                                <SelectItem value="3months">3ヶ月以内</SelectItem>
                                <SelectItem value="consult">要相談</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>修正回数の上限希望</Label>
                        <Select value={formData.revisionLimit} onValueChange={(v) => handleChange('revisionLimit', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="1">1回</SelectItem>
                                <SelectItem value="2">2回</SelectItem>
                                <SelectItem value="3">3回</SelectItem>
                                <SelectItem value="unlimited">無制限</SelectItem>
                                <SelectItem value="consult">要相談</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>中間チェックのタイミング</Label>
                        <Select value={formData.checkTiming} onValueChange={(v) => handleChange('checkTiming', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="planning">企画段階</SelectItem>
                                <SelectItem value="storyboard">絵コンテ段階</SelectItem>
                                <SelectItem value="first_draft">初回動画完成時</SelectItem>
                                <SelectItem value="consult">要相談</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>最終納品形式</Label>
                        <Select value={formData.format} onValueChange={(v) => handleChange('format', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="mp4">mp4</SelectItem>
                                <SelectItem value="mov">mov</SelectItem>
                                <SelectItem value="both">両方</SelectItem>
                                <SelectItem value="other">その他</SelectItem>
                            </SelectContent>
                        </Select>
                        {formData.format === 'other' && (
                            <Input
                                placeholder="具体的な形式を入力してください"
                                value={formData.formatCustom || ''}
                                onChange={(e) => handleChange('formatCustom', e.target.value)}
                                className="bg-background/50 border-border mt-2"
                            />
                        )}
                    </div>
                    <div className="space-y-2">
                        <Label>追加素材制作の可能性</Label>
                        <Select value={formData.assets} onValueChange={(v) => handleChange('assets', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="yes">あり</SelectItem>
                                <SelectItem value="no">なし</SelectItem>
                                <SelectItem value="undecided">未定</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* 9. AI利用・権利関係 */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-lg text-primary">9. AI利用・権利関係</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label>使用するAIツールの開示</Label>
                        <Select value={formData.aiDisclosure} onValueChange={(v) => handleChange('aiDisclosure', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="full">全て開示必要</SelectItem>
                                <SelectItem value="major">主要ツールのみ開示</SelectItem>
                                <SelectItem value="none">開示不要</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>学習データへの投稿制約</Label>
                        <Select value={formData.dataConstraints} onValueChange={(v) => handleChange('dataConstraints', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="no_corporate">企業情報の投稿は避ける</SelectItem>
                                <SelectItem value="none">制限なし</SelectItem>
                                <SelectItem value="consult">要相談</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>AI生成物の権利帰属</Label>
                        <Select value={formData.ownership} onValueChange={(v) => handleChange('ownership', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="buyout">完全買取希望</SelectItem>
                                <SelectItem value="shared">共有</SelectItem>
                                <SelectItem value="creator">制作会社帰属</SelectItem>
                                <SelectItem value="consult">要相談</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>コンプライアンス書類</Label>
                        <Select value={formData.compliance} onValueChange={(v) => handleChange('compliance', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="certificate">AI使用に関する証明書必要</SelectItem>
                                <SelectItem value="simple">簡易報告で可</SelectItem>
                                <SelectItem value="none">不要</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* 10. その他 */}
            <Card className="bg-card border-border">
                <CardHeader>
                    <CardTitle className="text-lg text-primary">10. その他</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>特記事項・その他要望</Label>
                        <Textarea
                            placeholder="例: 連絡手段はChatwork希望、定例ミーティングを週1回実施したい"
                            value={formData.otherNotes}
                            onChange={(e) => handleChange('otherNotes', e.target.value)}
                            className="bg-background/50 border-border min-h-[100px]"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>制作会社への期待・重視する点</Label>
                        <Select value={formData.expectations} onValueChange={(v) => handleChange('expectations', v)}>
                            <SelectTrigger className="bg-background/50 border-border"><SelectValue placeholder="選択してください" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="quality">クオリティ</SelectItem>
                                <SelectItem value="speed">スピード</SelectItem>
                                <SelectItem value="communication">コミュニケーション</SelectItem>
                                <SelectItem value="price">価格</SelectItem>
                                <SelectItem value="track_record">実績</SelectItem>
                                <SelectItem value="other">その他</SelectItem>
                            </SelectContent>
                        </Select>
                        {formData.expectations === 'other' && (
                            <Input
                                placeholder="具体的な期待を入力してください"
                                value={formData.expectationsCustom || ''}
                                onChange={(e) => handleChange('expectationsCustom', e.target.value)}
                                className="bg-background/50 border-border mt-2"
                            />
                        )}
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end pt-4 sticky bottom-6">
                <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20 min-w-[200px] h-12 text-lg"
                >
                    {isSaving ? (
                        <>
                            <Sparkles className="mr-2 h-5 w-5 animate-spin" />
                            保存中...
                        </>
                    ) : (
                        <>
                            <Save className="mr-2 h-5 w-5" />
                            ヒアリング内容を保存
                        </>
                    )}
                </Button>
            </div>
        </div>
    )
}
