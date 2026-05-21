import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ExternalLink, MousePointer } from "lucide-react"

interface TopLinksTableProps {
  topLinks: Array<{
    id: string
    title: string
    url: string
    clickCount: number
    createdAt: Date
  }> | null
  isLoading?: boolean
}

export function TopLinksTable({ topLinks, isLoading }: TopLinksTableProps) {
  if (isLoading) {
    return (
      <Card className="bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
        <CardHeader>
          <CardTitle className="text-zinc-900 dark:text-zinc-100">Top Performing Links</CardTitle>
          <CardDescription className="text-zinc-400 dark:text-zinc-500">Your most clicked links</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-lg border border-zinc-200 dark:border-zinc-850 bg-zinc-100/50 dark:bg-zinc-800/50 animate-pulse"
              >
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <div className="flex-shrink-0 w-8 h-8 bg-zinc-200 dark:bg-zinc-700 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-1/3"></div>
                    <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2"></div>
                  </div>
                </div>
                <div className="w-12 h-6 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!topLinks || topLinks.length === 0) {
    return (
      <Card className="bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
        <CardHeader>
          <CardTitle className="text-zinc-900 dark:text-zinc-100">Top Performing Links</CardTitle>
          <CardDescription className="text-zinc-600 dark:text-zinc-400">Your most clicked links</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-zinc-500 dark:text-zinc-400">No links created yet</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
      <CardHeader>
        <CardTitle className="text-zinc-900 dark:text-zinc-100">Top Performing Links</CardTitle>
        <CardDescription className="text-zinc-600 dark:text-zinc-400">Your most clicked links</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {topLinks.map((link, index) => (
            <div
              key={link.id}
              className="flex items-center justify-between p-3 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 transition-colors hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50"
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <div className="flex-shrink-0 w-8 h-8 bg-zinc-200 dark:bg-zinc-700 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">{index + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">{link.title}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{link.url}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 flex-shrink-0">
                <div className="flex items-center space-x-1 text-zinc-600 dark:text-zinc-400">
                  <MousePointer className="h-3 w-3" />
                  <span className="text-sm font-medium">{link.clickCount.toLocaleString()}</span>
                </div>
                <ExternalLink className="h-3 w-3 text-zinc-400 dark:text-zinc-500" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}