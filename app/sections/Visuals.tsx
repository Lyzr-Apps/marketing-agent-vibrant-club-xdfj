'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2 } from 'lucide-react'
import { HiOutlineSparkles, HiOutlineArrowDownTray, HiOutlinePhoto } from 'react-icons/hi2'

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

interface VisualsProps {
  briefContext: string
  imageResults: ArtifactFile[]
  designInfo: DesignInfo | null
  loading: boolean
  error: string | null
  onGenerateImage: (brief: string, style: string) => void
}

const STYLE_OPTIONS = [
  { value: 'social_banner', label: 'Social Banner' },
  { value: 'blog_hero', label: 'Blog Hero' },
  { value: 'ad_creative', label: 'Ad Creative' },
  { value: 'email_header', label: 'Email Header' },
]

export default function Visuals({ briefContext, imageResults, designInfo, loading, error, onGenerateImage }: VisualsProps) {
  const [imageBrief, setImageBrief] = React.useState('')
  const [selectedStyle, setSelectedStyle] = React.useState('social_banner')

  React.useEffect(() => {
    if (briefContext && !imageBrief) {
      setImageBrief(briefContext)
    }
  }, [briefContext, imageBrief])

  const images = Array.isArray(imageResults) ? imageResults : []

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Visual Assets</h2>
        <p className="text-sm text-muted-foreground mt-1">Generate marketing graphics powered by the Graphic Designer Agent.</p>
      </div>

      {/* Input Form */}
      <Card className="glass-card border-border shadow-lg">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold">Image Brief</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Describe Your Visual</Label>
            <Textarea
              placeholder="Describe the image you want to generate (auto-filled from content brief if available)..."
              value={imageBrief}
              onChange={(e) => setImageBrief(e.target.value)}
              rows={4}
              className="bg-background/50"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 space-y-2">
              <Label className="text-sm font-medium">Style</Label>
              <Select value={selectedStyle} onValueChange={setSelectedStyle}>
                <SelectTrigger className="bg-background/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STYLE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                onClick={() => onGenerateImage(imageBrief, selectedStyle)}
                disabled={loading || !imageBrief.trim()}
                className="px-8 py-6 font-semibold shadow-lg"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <HiOutlineSparkles className="mr-2 h-5 w-5" />
                    Generate Graphics
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/30">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <Card key={n} className="glass-card border-border shadow-lg overflow-hidden">
              <div className="skeleton-loading h-56 w-full" />
              <CardContent className="p-4 space-y-2">
                <div className="skeleton-loading h-4 w-2/3 rounded" />
                <div className="skeleton-loading h-3 w-1/2 rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Image Gallery */}
      {!loading && images.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Generated Images</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {images.map((img, i) => (
              <Card key={i} className="glass-card border-border shadow-lg overflow-hidden group">
                <div className="relative aspect-video bg-muted">
                  {img?.file_url ? (
                    <img
                      src={img.file_url}
                      alt={img?.name ?? `Generated image ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <HiOutlinePhoto className="w-10 h-10 text-muted-foreground/40" />
                    </div>
                  )}
                  {/* Download overlay */}
                  {img?.file_url && (
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                      <a
                        href={img.file_url}
                        download={img?.name ?? `image-${i + 1}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 rounded-xl bg-white/90 hover:bg-white transition-colors"
                      >
                        <HiOutlineArrowDownTray className="w-5 h-5 text-foreground" />
                      </a>
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <p className="text-sm font-medium text-foreground truncate">{img?.name ?? `Image ${i + 1}`}</p>
                  {img?.format_type && (
                    <Badge variant="outline" className="text-[10px] mt-1">{img.format_type}</Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Design Info */}
      {!loading && designInfo && (
        <Card className="glass-card border-border shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Design Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {designInfo?.image_description && (
              <div>
                <p className="text-xs font-medium text-muted-foreground">Description</p>
                <p className="text-sm text-foreground mt-0.5">{designInfo.image_description}</p>
              </div>
            )}
            {designInfo?.style && (
              <div>
                <p className="text-xs font-medium text-muted-foreground">Style</p>
                <Badge variant="secondary" className="mt-0.5">{designInfo.style}</Badge>
              </div>
            )}
            {designInfo?.design_notes && (
              <div>
                <p className="text-xs font-medium text-muted-foreground">Design Notes</p>
                <p className="text-sm text-foreground mt-0.5">{designInfo.design_notes}</p>
              </div>
            )}
            {designInfo?.prompt_used && (
              <div>
                <p className="text-xs font-medium text-muted-foreground">Prompt Used</p>
                <p className="text-xs text-muted-foreground mt-0.5 font-mono bg-muted/50 p-2 rounded-lg">{designInfo.prompt_used}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!loading && images.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <HiOutlinePhoto className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">No visuals generated yet</h3>
          <p className="text-sm text-muted-foreground text-center max-w-md">
            Describe your visual concept above and click Generate Graphics to create marketing images.
          </p>
        </div>
      )}
    </div>
  )
}
