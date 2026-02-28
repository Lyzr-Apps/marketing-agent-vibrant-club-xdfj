'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Loader2 } from 'lucide-react'
import { HiOutlineClipboard, HiOutlineArrowDownTray, HiOutlineArrowPath, HiOutlinePencil, HiOutlineCheck } from 'react-icons/hi2'
import { copyToClipboard } from '@/lib/clipboard'

interface ContentResult {
  content_type?: string
  title?: string
  content?: string
  word_count?: number
  target_audience?: string
  tone?: string
  keywords_used?: string[]
  seo_score?: number
  readability_score?: number
  keyword_analysis?: Array<{ keyword?: string; density?: number; occurrences?: number }>
  meta_title?: string
  meta_description?: string
  heading_structure_score?: number
  content_length_assessment?: string
  improvement_suggestions?: Array<{ priority?: number; suggestion?: string; impact?: string }>
}

interface ContentOutputProps {
  contentResult: ContentResult | null
  loading: boolean
  onRegenerate: () => void
  error: string | null
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function ScoreCircle({ score, label, size = 80 }: { score: number; label: string; size?: number }) {
  const radius = (size - 10) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score >= 80 ? 'text-green-500' : score >= 60 ? 'text-yellow-500' : 'text-red-500'
  const strokeColor = score >= 80 ? 'stroke-green-500' : score >= 60 ? 'stroke-yellow-500' : 'stroke-red-500'

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="5" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" className={strokeColor} strokeWidth="5" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <span className={`text-xl font-bold ${color} -mt-14`}>{score}</span>
      <span className="text-[11px] text-muted-foreground mt-6">{label}</span>
    </div>
  )
}

export default function ContentOutput({ contentResult, loading, onRegenerate, error }: ContentOutputProps) {
  const [editing, setEditing] = React.useState(false)
  const [editedContent, setEditedContent] = React.useState('')
  const [copyStatus, setCopyStatus] = React.useState(false)
  const [editedMetaTitle, setEditedMetaTitle] = React.useState('')
  const [editedMetaDesc, setEditedMetaDesc] = React.useState('')

  React.useEffect(() => {
    if (contentResult?.content) setEditedContent(contentResult.content)
    if (contentResult?.meta_title) setEditedMetaTitle(contentResult.meta_title)
    if (contentResult?.meta_description) setEditedMetaDesc(contentResult.meta_description)
  }, [contentResult])

  const handleCopy = async () => {
    await copyToClipboard(editedContent || contentResult?.content || '')
    setCopyStatus(true)
    setTimeout(() => setCopyStatus(false), 2000)
  }

  const handleDownload = () => {
    const text = editedContent || contentResult?.content || ''
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${contentResult?.title ?? 'content'}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <h2 className="text-2xl font-semibold text-foreground">Content Output</h2>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-4">
            <div className="skeleton-loading h-8 w-2/3 rounded-lg" />
            <div className="skeleton-loading h-4 w-full rounded-lg" />
            <div className="skeleton-loading h-4 w-5/6 rounded-lg" />
            <div className="skeleton-loading h-4 w-4/5 rounded-lg" />
            <div className="skeleton-loading h-4 w-full rounded-lg" />
            <div className="skeleton-loading h-4 w-3/4 rounded-lg" />
            <div className="skeleton-loading h-4 w-5/6 rounded-lg" />
          </div>
          <div className="lg:col-span-2 space-y-4">
            <div className="skeleton-loading h-24 w-full rounded-xl" />
            <div className="skeleton-loading h-32 w-full rounded-xl" />
            <div className="skeleton-loading h-20 w-full rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <h2 className="text-2xl font-semibold text-foreground">Content Output</h2>
        <Card className="border-destructive/50">
          <CardContent className="p-6">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={onRegenerate} className="mt-3">
              <HiOutlineArrowPath className="w-4 h-4 mr-2" /> Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!contentResult) {
    return (
      <div className="max-w-6xl mx-auto flex flex-col items-center justify-center py-20">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
          <HiOutlinePencil className="w-7 h-7 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-1">No content yet</h3>
        <p className="text-sm text-muted-foreground">Fill in the Campaign Brief and generate content to see results here.</p>
      </div>
    )
  }

  const keywordAnalysis = Array.isArray(contentResult?.keyword_analysis) ? contentResult.keyword_analysis : []
  const suggestions = Array.isArray(contentResult?.improvement_suggestions) ? contentResult.improvement_suggestions : []
  const keywordsUsed = Array.isArray(contentResult?.keywords_used) ? contentResult.keywords_used : []

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">{contentResult?.title ?? 'Content Output'}</h2>
          <div className="flex items-center gap-2 mt-1">
            {contentResult?.content_type && <Badge variant="secondary">{contentResult.content_type}</Badge>}
            {contentResult?.tone && <Badge variant="outline">{contentResult.tone}</Badge>}
            {(contentResult?.word_count ?? 0) > 0 && <span className="text-xs text-muted-foreground">{contentResult?.word_count} words</span>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copyStatus ? <HiOutlineCheck className="w-4 h-4 mr-1" /> : <HiOutlineClipboard className="w-4 h-4 mr-1" />}
            {copyStatus ? 'Copied' : 'Copy'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <HiOutlineArrowDownTray className="w-4 h-4 mr-1" /> Download
          </Button>
          <Button variant="outline" size="sm" onClick={onRegenerate}>
            <HiOutlineArrowPath className="w-4 h-4 mr-1" /> Regenerate
          </Button>
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Content */}
        <Card className="lg:col-span-3 glass-card border-border shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold">Content</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setEditing(!editing)}>
              <HiOutlinePencil className="w-4 h-4 mr-1" />
              {editing ? 'Preview' : 'Edit'}
            </Button>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-[60vh]">
              {editing ? (
                <Textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  rows={20}
                  className="font-mono text-sm bg-background/50"
                />
              ) : (
                <div className="prose prose-sm max-w-none text-foreground">
                  {renderMarkdown(editedContent || contentResult?.content || '')}
                </div>
              )}
            </ScrollArea>
            {keywordsUsed.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-xs font-medium text-muted-foreground mb-2">Keywords Used</p>
                <div className="flex flex-wrap gap-1.5">
                  {keywordsUsed.map((kw, i) => (
                    <Badge key={i} variant="outline" className="text-xs">{kw}</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right: SEO Panel */}
        <div className="lg:col-span-2 space-y-4">
          {/* Scores */}
          <Card className="glass-card border-border shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">SEO Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-around py-2">
                <ScoreCircle score={contentResult?.seo_score ?? 0} label="SEO Score" />
                <ScoreCircle score={contentResult?.readability_score ?? 0} label="Readability" />
                <ScoreCircle score={contentResult?.heading_structure_score ?? 0} label="Structure" size={70} />
              </div>
              {contentResult?.content_length_assessment && (
                <p className="text-xs text-muted-foreground text-center mt-2">{contentResult.content_length_assessment}</p>
              )}
              {contentResult?.target_audience && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs font-medium text-muted-foreground">Target Audience</p>
                  <p className="text-sm text-foreground mt-0.5">{contentResult.target_audience}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Keyword Density */}
          {keywordAnalysis.length > 0 && (
            <Card className="glass-card border-border shadow-lg">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Keyword Density</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Keyword</TableHead>
                      <TableHead className="text-xs text-right">Density</TableHead>
                      <TableHead className="text-xs text-right">Count</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {keywordAnalysis.map((ka, i) => (
                      <TableRow key={i}>
                        <TableCell className="text-xs font-medium">{ka?.keyword ?? '-'}</TableCell>
                        <TableCell className="text-xs text-right">{typeof ka?.density === 'number' ? `${ka.density.toFixed(2)}%` : '-'}</TableCell>
                        <TableCell className="text-xs text-right">{ka?.occurrences ?? '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Meta */}
          <Card className="glass-card border-border shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Meta Tags</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Meta Title</Label>
                <Input
                  value={editedMetaTitle}
                  onChange={(e) => setEditedMetaTitle(e.target.value)}
                  className="text-xs bg-background/50"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Meta Description</Label>
                <Textarea
                  value={editedMetaDesc}
                  onChange={(e) => setEditedMetaDesc(e.target.value)}
                  rows={3}
                  className="text-xs bg-background/50"
                />
              </div>
            </CardContent>
          </Card>

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <Card className="glass-card border-border shadow-lg">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Improvement Suggestions</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3">
                  {suggestions.map((s, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                        {s?.priority ?? (i + 1)}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm text-foreground">{s?.suggestion ?? ''}</p>
                        {s?.impact && (
                          <Badge variant="outline" className="text-[10px] mt-1">
                            Impact: {s.impact}
                          </Badge>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
