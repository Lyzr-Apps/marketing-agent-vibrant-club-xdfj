'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Loader2 } from 'lucide-react'
import { HiOutlineSparkles, HiOutlineXMark, HiOutlinePlusSmall } from 'react-icons/hi2'
import { cn } from '@/lib/utils'

export interface BriefData {
  contentTypes: string[]
  topic: string
  targetAudience: string
  keywords: string[]
  tone: string
  additionalNotes: string
}

interface CampaignBriefProps {
  onGenerate: (brief: BriefData) => void
  loading: boolean
  useSample: boolean
  onToggleSample: (val: boolean) => void
}

const CONTENT_TYPES = ['Blog', 'Social', 'Email', 'Ad Copy', 'Product Description']
const TONES = ['Professional', 'Casual', 'Persuasive', 'Informative', 'Playful']

const SAMPLE_BRIEF: BriefData = {
  contentTypes: ['Blog', 'Social'],
  topic: 'How AI is Transforming Digital Marketing in 2025',
  targetAudience: 'Marketing managers and CMOs at mid-size B2B companies',
  keywords: ['AI marketing', 'digital transformation', 'marketing automation', 'data-driven marketing'],
  tone: 'Professional',
  additionalNotes: 'Include specific case studies and statistics. Focus on actionable insights that marketing teams can implement immediately.',
}

export default function CampaignBrief({ onGenerate, loading, useSample, onToggleSample }: CampaignBriefProps) {
  const [formData, setFormData] = React.useState<BriefData>({
    contentTypes: [],
    topic: '',
    targetAudience: '',
    keywords: [],
    tone: '',
    additionalNotes: '',
  })
  const [keywordInput, setKeywordInput] = React.useState('')

  React.useEffect(() => {
    if (useSample) {
      setFormData(SAMPLE_BRIEF)
    } else {
      setFormData({
        contentTypes: [],
        topic: '',
        targetAudience: '',
        keywords: [],
        tone: '',
        additionalNotes: '',
      })
    }
  }, [useSample])

  const toggleContentType = (type: string) => {
    setFormData(prev => ({
      ...prev,
      contentTypes: prev.contentTypes.includes(type)
        ? prev.contentTypes.filter(t => t !== type)
        : [...prev.contentTypes, type],
    }))
  }

  const addKeyword = () => {
    const trimmed = keywordInput.trim()
    if (trimmed && !formData.keywords.includes(trimmed)) {
      setFormData(prev => ({ ...prev, keywords: [...prev.keywords, trimmed] }))
      setKeywordInput('')
    }
  }

  const removeKeyword = (keyword: string) => {
    setFormData(prev => ({ ...prev, keywords: prev.keywords.filter(k => k !== keyword) }))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addKeyword()
    }
  }

  const canSubmit = formData.contentTypes.length > 0 && formData.topic.trim().length > 0

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Campaign Brief</h2>
          <p className="text-sm text-muted-foreground mt-1">Define your content strategy and let AI create optimized marketing content.</p>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
          <Switch id="sample-toggle" checked={useSample} onCheckedChange={onToggleSample} />
        </div>
      </div>

      {/* Form */}
      <Card className="glass-card border-border shadow-lg">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold">Content Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Content Type Chips */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Content Type *</Label>
            <div className="flex flex-wrap gap-2">
              {CONTENT_TYPES.map((type) => {
                const selected = formData.contentTypes.includes(type)
                return (
                  <button
                    key={type}
                    onClick={() => toggleContentType(type)}
                    className={cn(
                      "px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200",
                      selected
                        ? "bg-primary text-primary-foreground border-primary shadow-md"
                        : "bg-card text-foreground border-border hover:border-primary/50"
                    )}
                  >
                    {type}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Topic */}
          <div className="space-y-2">
            <Label htmlFor="topic" className="text-sm font-medium">Topic / Headline *</Label>
            <Input
              id="topic"
              placeholder="Enter your content topic or headline"
              value={formData.topic}
              onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
              className="bg-background/50"
            />
          </div>

          {/* Target Audience */}
          <div className="space-y-2">
            <Label htmlFor="audience" className="text-sm font-medium">Target Audience</Label>
            <Input
              id="audience"
              placeholder="e.g., Marketing managers at B2B SaaS companies"
              value={formData.targetAudience}
              onChange={(e) => setFormData(prev => ({ ...prev, targetAudience: e.target.value }))}
              className="bg-background/50"
            />
          </div>

          {/* Keywords */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Keywords</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Type a keyword and press Enter"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="bg-background/50"
              />
              <Button variant="outline" size="icon" onClick={addKeyword} className="flex-shrink-0">
                <HiOutlinePlusSmall className="w-5 h-5" />
              </Button>
            </div>
            {formData.keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.keywords.map((kw) => (
                  <Badge key={kw} variant="secondary" className="pl-3 pr-1 py-1 gap-1 text-xs">
                    {kw}
                    <button onClick={() => removeKeyword(kw)} className="p-0.5 rounded-full hover:bg-muted">
                      <HiOutlineXMark className="w-3.5 h-3.5" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Tone */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Tone</Label>
            <Select
              value={formData.tone}
              onValueChange={(val) => setFormData(prev => ({ ...prev, tone: val }))}
            >
              <SelectTrigger className="bg-background/50">
                <SelectValue placeholder="Select a tone" />
              </SelectTrigger>
              <SelectContent>
                {TONES.map((tone) => (
                  <SelectItem key={tone} value={tone}>{tone}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Additional Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-sm font-medium">Additional Notes</Label>
            <Textarea
              id="notes"
              placeholder="Any extra context, references, or requirements..."
              value={formData.additionalNotes}
              onChange={(e) => setFormData(prev => ({ ...prev, additionalNotes: e.target.value }))}
              rows={4}
              className="bg-background/50"
            />
          </div>

          {/* Submit */}
          <Button
            onClick={() => onGenerate(formData)}
            disabled={loading || !canSubmit}
            className="w-full py-6 text-base font-semibold shadow-lg"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Generating Content...
              </>
            ) : (
              <>
                <HiOutlineSparkles className="mr-2 h-5 w-5" />
                Generate Content
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
