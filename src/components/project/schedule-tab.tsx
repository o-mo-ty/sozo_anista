import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ExternalLink, Maximize2 } from "lucide-react"

interface ScheduleTabProps {
    projectId: string
}

export function ScheduleTab({ projectId }: ScheduleTabProps) {
    const editableUrl = "https://docs.google.com/spreadsheets/d/1UvgjFYMh6PyHNvDR5u77G1LaY6LZ0O8614KRI833baw/edit?usp=sharing"
    const readOnlyUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTe9GksC7_FQOVR7FPETHGv69-pofM6jtKkyEMD5KH9oxOB0ts334Gwd0QhWd1etQe4zqX3ZdejLxak/pubhtml?gid=0&single=true&widget=true&headers=false"

    return (
        <div className="space-y-6">
            <Card className="bg-card/50 border-border backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle>スケジュール</CardTitle>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <a href={editableUrl} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="mr-2 h-4 w-4" />
                                別タブで開く
                            </a>
                        </Button>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                    <Maximize2 className="mr-2 h-4 w-4" />
                                    拡大表示
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-[98vw] sm:max-w-[98vw] h-[95vh] flex flex-col p-0 gap-0">
                                <DialogHeader className="p-4 border-b">
                                    <DialogTitle>スケジュール（拡大表示）</DialogTitle>
                                </DialogHeader>
                                <div className="flex-1 w-full h-full overflow-hidden">
                                    <iframe
                                        src={editableUrl + "&rm=minimal"}
                                        className="w-full h-full border-0"
                                    ></iframe>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardHeader>
                <CardContent className="p-0 overflow-hidden">
                    <div className="w-full h-[2000px]">
                        <iframe
                            src={editableUrl + "&rm=minimal"}
                            className="w-full h-full border-0"
                        ></iframe>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
