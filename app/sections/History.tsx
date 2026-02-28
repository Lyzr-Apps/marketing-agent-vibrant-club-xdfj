'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { HiOutlineClock, HiOutlineDocumentText, HiOutlineChevronDown, HiOutlineChevronUp, HiOutlineTrash, HiOutlinePhoto } from 'react-icons/hi2'

export interface HistoryEntry {
  id: string
  timestamp: string
  contentType: string
  title: string
  seoScore: number
  contentSnippet: string
  fullContent: string
  images: Array<{ file_url?: string; name?: string }>
}

interface HistoryProps {
  entries: HistoryEntry[]
  onClearHistory: () => void
}

export default function History({ entries, onClearHistory }: HistoryProps) {
  const [expandedId, setExpandedId] = React.useState<string | null>(null)
  const [filterType, setFilterType] = React.useState<string>('all')

  const safeEntries = Array.isArray(entries) ? entries : []

  const filteredEntries = filterType === 'all'
    ? safeEntries
    : safeEntries.filter(e => e?.contentType === filterType)

  const contentTypes = Array.from(new Set(safeEntries.map(e => e?.contentType).filter(Boolean)))

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id)
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-700 border-green-200'
    if (score >= 60) return 'bg-yellow-100 text-yellow-700 border-yellow-200'
    return 'bg-red-100 text-red-700 border-red-200'
  }

  if (safeEntries.length === 0) {
    return (
      <div className="max-w-4xl mx-auto flex flex-col items-center justify-center py-20">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <HiOutlineClock className="w-7 h-7 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-1">No history yet</h3>
        <p className="text-sm text-muted-foreground text-center max-w-md">
          Create your first campaign by filling in the Campaign Brief. Your generated content and visuals will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">History</h2>
          <p className="text-sm text-muted-foreground mt-1">{safeEntries.length} campaign{safeEntries.length !== 1 ? 's' : ''} generated</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-40 bg-background/50">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {contentTypes.map((type) => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={onClearHistory} className="text-destructive hover:text-destructive">
            <HiOutlineTrash className="w-4 h-4 mr-1" /> Clear
          </Button>
        </div>
      </div>

      {/* Entries */}
      <ScrollArea className="max-h-[70vh]">
        <div className="space-y-3">
          {filteredEntries.map((entry) => {
            const isExpanded = expandedId === entry?.id
            const entryImages = Array.isArray(entry?.images) ? entry.images : []

            return (
              <Card key={entry?.id} className="glass-card border-border shadow-md transition-all duration-200">
                <button
                  className="w-full text-left"
                  onClick={() => entry?.id && toggleExpand(entry.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                          <HiOutlineDocumentText className="w-4 h-4 text-primary" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-semibold text-foreground truncate">{entry?.title ?? 'Untitled'}</h4>
                            {entry?.contentType && <Badge variant="secondary" className="text-[10px]">{entry.contentType}</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{entry?.timestamp ?? ''}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                        {typeof entry?.seoScore === 'number' && (
                          <Badge variant="outline" className={`text-xs font-bold border ${getScoreColor(entry.seoScore)}`}>
                            SEO: {entry.seoScore}
                          </Badge>
                        )}
                        {entryImages.length > 0 && (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <HiOutlinePhoto className="w-3.5 h-3.5" />
                            <span className="text-xs">{entryImages.length}</span>
                          </div>
                        )}
                        {isExpanded
                          ? <HiOutlineChevronUp className="w-4 h-4 text-muted-foreground" />
                          : <HiOutlineChevronDown className="w-4 h-4 text-muted-foreground" />
                        }
                      </div>
                    </div>

                    {/* Preview snippet */}
                    {!isExpanded && entry?.contentSnippet && (
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{entry.contentSnippet}</p>
                    )}
                  </CardContent>
                </button>

                {/* Expanded content */}
                {isExpanded && (
                  <div className="px-4 pb-4">
                    <Separator className="mb-4" />
                    <div className="space-y-4">
                      {entry?.fullContent && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">Full Content</p>
                          <div className="bg-background/50 rounded-lg p-4 max-h-60 overflow-y-auto">
                            <p className="text-sm text-foreground whitespace-pre-wrap">{entry.fullContent}</p>
                          </div>
                        </div>
                      )}
                      {entryImages.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-2">Associated Visuals</p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {entryImages.map((img, i) => (
                              <div key={i} className="aspect-video rounded-lg bg-muted overflow-hidden">
                                {img?.file_url ? (
                                  <img src={img.file_url} alt={img?.name ?? `Image ${i + 1}`} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <HiOutlinePhoto className="w-6 h-6 text-muted-foreground/40" />
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}
