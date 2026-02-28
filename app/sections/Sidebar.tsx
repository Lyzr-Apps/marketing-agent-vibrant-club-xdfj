'use client'

import React from 'react'
import { HiOutlineDocumentText, HiOutlinePhoto, HiOutlineClock, HiOutlineChartBar, HiOutlinePencilSquare } from 'react-icons/hi2'
import { cn } from '@/lib/utils'

export type SectionId = 'brief' | 'content' | 'visuals' | 'history'

interface SidebarProps {
  activeSection: SectionId
  onSectionChange: (section: SectionId) => void
  hasContent: boolean
}

const NAV_ITEMS: { id: SectionId; label: string; icon: React.ReactNode }[] = [
  { id: 'brief', label: 'Campaign Brief', icon: <HiOutlinePencilSquare className="w-5 h-5" /> },
  { id: 'content', label: 'Content Output', icon: <HiOutlineDocumentText className="w-5 h-5" /> },
  { id: 'visuals', label: 'Visuals', icon: <HiOutlinePhoto className="w-5 h-5" /> },
  { id: 'history', label: 'History', icon: <HiOutlineClock className="w-5 h-5" /> },
]

export default function Sidebar({ activeSection, onSectionChange, hasContent }: SidebarProps) {
  const [collapsed, setCollapsed] = React.useState(false)

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="fixed top-4 left-4 z-50 md:hidden p-2 rounded-lg bg-card border border-border shadow-md"
        aria-label="Toggle sidebar"
      >
        <HiOutlineChartBar className="w-5 h-5 text-foreground" />
      </button>

      {/* Overlay for mobile */}
      {!collapsed && (
        <div
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={() => setCollapsed(true)}
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 bottom-0 z-40 flex flex-col w-64 bg-sidebar-background border-r border-sidebar-border transition-transform duration-300",
          "md:translate-x-0 md:static md:z-auto",
          collapsed ? "-translate-x-full" : "translate-x-0"
        )}
      >
        {/* Branding */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-sidebar-border">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary/10">
            <HiOutlineChartBar className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-semibold text-sm text-sidebar-foreground leading-tight">Marketing</h1>
            <p className="text-xs text-muted-foreground leading-tight">Command Center</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            const isDisabled = (item.id === 'content') && !hasContent

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (!isDisabled) {
                    onSectionChange(item.id)
                    setCollapsed(true)
                  }
                }}
                disabled={isDisabled}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-sidebar-foreground hover:bg-sidebar-accent",
                  isDisabled && "opacity-40 cursor-not-allowed"
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Agent Status */}
        <div className="px-4 pb-6">
          <div className="p-4 rounded-xl bg-sidebar-accent border border-sidebar-border">
            <p className="text-xs font-semibold text-sidebar-foreground mb-3">Agents</p>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                <span className="text-xs text-muted-foreground truncate">Content Manager</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                <span className="text-xs text-muted-foreground truncate">Graphic Designer</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 flex-shrink-0 ml-0.5" />
                <span className="text-[11px] text-muted-foreground/60 truncate italic">Content Writer (sub-agent)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 flex-shrink-0 ml-0.5" />
                <span className="text-[11px] text-muted-foreground/60 truncate italic">SEO Analyst (sub-agent)</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
