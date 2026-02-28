'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import Sidebar from './sections/Sidebar'
import type { SectionId } from './sections/Sidebar'
import CampaignBrief from './sections/CampaignBrief'
import type { BriefData } from './sections/CampaignBrief'
import ContentOutput from './sections/ContentOutput'
import Visuals from './sections/Visuals'
import History from './sections/History'
import type { HistoryEntry } from './sections/History'

// Agent IDs
const CONTENT_MANAGER_ID = '69a279cdcc44e0dcaf39e895'
const GRAPHIC_DESIGNER_ID = '69a279b6e558069e826f03ed'

// localStorage key
const HISTORY_STORAGE_KEY = 'mcc_history'

// ErrorBoundary class component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// Content result interface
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

interface ArtifactFile {
  file_url?: string
  name?: string
  format_type?: string
}

interface DesignInfo {
  image_description?: string
  style?: string
  prompt_used?: string
  design_notes?: string
}

export default function Page() {
  // Navigation state
  const [activeSection, setActiveSection] = useState<SectionId>('brief')

  // Content Manager state
  const [contentResult, setContentResult] = useState<ContentResult | null>(null)
  const [contentLoading, setContentLoading] = useState(false)
  const [contentError, setContentError] = useState<string | null>(null)
  const [lastBrief, setLastBrief] = useState<BriefData | null>(null)

  // Graphic Designer state
  const [imageResults, setImageResults] = useState<ArtifactFile[]>([])
  const [designInfo, setDesignInfo] = useState<DesignInfo | null>(null)
  const [imageLoading, setImageLoading] = useState(false)
  const [imageError, setImageError] = useState<string | null>(null)

  // History state
  const [history, setHistory] = useState<HistoryEntry[]>([])

  // Sample data toggle
  const [useSample, setUseSample] = useState(false)

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // Save history to localStorage
  const saveHistory = useCallback((entries: HistoryEntry[]) => {
    setHistory(entries)
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries))
    } catch {
      // ignore storage errors
    }
  }, [])

  // Build message from brief data
  const buildMessage = (brief: BriefData): string => {
    const parts: string[] = []
    parts.push(`Create ${brief.contentTypes.join(' and ')} content about: ${brief.topic}`)
    if (brief.targetAudience) parts.push(`Target audience: ${brief.targetAudience}`)
    if (brief.keywords.length > 0) parts.push(`Keywords: ${brief.keywords.join(', ')}`)
    if (brief.tone) parts.push(`Tone: ${brief.tone}`)
    if (brief.additionalNotes) parts.push(`Additional notes: ${brief.additionalNotes}`)
    return parts.join('\n')
  }

  // Generate content handler
  const handleGenerateContent = useCallback(async (brief: BriefData) => {
    setLastBrief(brief)
    setContentLoading(true)
    setContentError(null)
    setActiveSection('content')

    try {
      const message = buildMessage(brief)
      const result = await callAIAgent(message, CONTENT_MANAGER_ID)

      if (result?.success) {
        const data = result?.response?.result as ContentResult
        setContentResult(data ?? null)
        setContentError(null)

        // Add to history
        const entry: HistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          timestamp: new Date().toLocaleString(),
          contentType: data?.content_type ?? brief.contentTypes[0] ?? 'Content',
          title: data?.title ?? brief.topic,
          seoScore: data?.seo_score ?? 0,
          contentSnippet: (data?.content ?? '').slice(0, 200),
          fullContent: data?.content ?? '',
          images: [],
        }
        saveHistory([entry, ...history])
      } else {
        setContentError(result?.error ?? result?.response?.message ?? 'Failed to generate content. Please try again.')
        setContentResult(null)
      }
    } catch (err) {
      setContentError(err instanceof Error ? err.message : 'An unexpected error occurred.')
      setContentResult(null)
    } finally {
      setContentLoading(false)
    }
  }, [history, saveHistory])

  // Regenerate content
  const handleRegenerate = useCallback(() => {
    if (lastBrief) {
      handleGenerateContent(lastBrief)
    }
  }, [lastBrief, handleGenerateContent])

  // Generate image handler
  const handleGenerateImage = useCallback(async (brief: string, style: string) => {
    setImageLoading(true)
    setImageError(null)

    try {
      const styleName = style.replace(/_/g, ' ')
      const message = `Create a ${styleName} for: ${brief}`
      const result = await callAIAgent(message, GRAPHIC_DESIGNER_ID)

      if (result?.success) {
        const files = Array.isArray(result?.module_outputs?.artifact_files)
          ? result.module_outputs.artifact_files
          : []
        setImageResults(files)
        setDesignInfo((result?.response?.result as DesignInfo) ?? null)

        // Attach images to most recent history entry
        if (files.length > 0 && history.length > 0) {
          const updatedHistory = [...history]
          const latestEntry = { ...updatedHistory[0] }
          const existingImages = Array.isArray(latestEntry.images) ? latestEntry.images : []
          latestEntry.images = [...existingImages, ...files]
          updatedHistory[0] = latestEntry
          saveHistory(updatedHistory)
        }
      } else {
        setImageError(result?.error ?? result?.response?.message ?? 'Failed to generate images. Please try again.')
      }
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setImageLoading(false)
    }
  }, [history, saveHistory])

  // Clear history handler
  const handleClearHistory = useCallback(() => {
    saveHistory([])
  }, [saveHistory])

  // Brief context for visuals auto-fill
  const briefContext = lastBrief
    ? `${lastBrief.topic}${lastBrief.targetAudience ? ` for ${lastBrief.targetAudience}` : ''}`
    : ''

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen bg-background text-foreground">
        <Sidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          hasContent={contentResult !== null}
        />

        <main className="flex-1 min-w-0 px-4 md:px-8 py-8 md:py-10 md:pl-8">
          <div className="md:ml-0 ml-8">
            {activeSection === 'brief' && (
              <CampaignBrief
                onGenerate={handleGenerateContent}
                loading={contentLoading}
                useSample={useSample}
                onToggleSample={setUseSample}
              />
            )}

            {activeSection === 'content' && (
              <ContentOutput
                contentResult={contentResult}
                loading={contentLoading}
                onRegenerate={handleRegenerate}
                error={contentError}
              />
            )}

            {activeSection === 'visuals' && (
              <Visuals
                briefContext={briefContext}
                imageResults={imageResults}
                designInfo={designInfo}
                loading={imageLoading}
                error={imageError}
                onGenerateImage={handleGenerateImage}
              />
            )}

            {activeSection === 'history' && (
              <History
                entries={history}
                onClearHistory={handleClearHistory}
              />
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
