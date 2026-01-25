import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ExternalLink, Film, Info } from 'lucide-react'

interface VideoTabProps {
    projectId: string
}

export function VideoTab({ projectId }: VideoTabProps) {
    // 将来的にはDBからプロジェクトごとのFrame.io URLを取得する
    const frameIoUrl = "https://frame.io/"

    return (
        <div className="space-y-6">
            <Card className="bg-card/50 border-border backdrop-blur-sm">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <CardTitle className="flex items-center gap-2">
                                <Film className="h-5 w-5 text-indigo-500" />
                                ラフビデオ確認 (Frame.io)
                            </CardTitle>
                            <CardDescription>
                                動画のプレビュー、詳細なレビュー、修正指示は Frame.io 上で行います。
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg text-center bg-zinc-50/50 dark:bg-zinc-900/50">
                        <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-4">
                            <Film className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">Frame.io で動画を確認する</h3>
                        <p className="text-muted-foreground max-w-md mb-6">
                            制作中の動画ファイルは Frame.io にアップロードされています。
                            以下のボタンからプロジェクトページへ移動し、タイムコードごとのコメントや手書き修正を行ってください。
                        </p>

                        <Button
                            size="lg"
                            className="bg-[#5C5CFF] hover:bg-[#4B4BFF] text-white gap-2 font-medium"
                            onClick={() => window.open(frameIoUrl, '_blank')}
                        >
                            Frame.io プロジェクトを開く
                            <ExternalLink className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 p-4 rounded-md flex gap-3 text-sm">
                        <Info className="h-5 w-5 flex-shrink-0" />
                        <div>
                            <p className="font-semibold mb-1">レビューのヒント</p>
                            <ul className="list-disc list-inside space-y-1 opacity-90">
                                <li>画面をクリックするだけで、その時点のフレームにコメントできます。</li>
                                <li>ペンツールを使って、画面上に直接修正指示を書き込むことができます。</li>
                                <li>「承認 (Approved)」または「要修正 (Needs Fix)」のステータス変更をお願いします。</li>
                            </ul>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
