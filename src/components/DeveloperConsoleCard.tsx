import React, { useState, useEffect, useRef } from 'react'
import { Terminal, Server, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useReducedMotion } from 'motion/react'
import { BentoCard } from './BentoCard'

export interface DeveloperConsoleCardProps {
  className?: string
}

type ConsoleTab = 'endpoint' | 'terminal'

export const DeveloperConsoleCard: React.FC<DeveloperConsoleCardProps> = ({
  className = '',
}) => {
  const { t } = useTranslation()
  const shouldReduceMotion = useReducedMotion()
  const [activeTab, setActiveTab] = useState<ConsoleTab>('endpoint')

  const fullCommand = 'php artisan serve'
  const [displayedCommand, setDisplayedCommand] = useState(
    shouldReduceMotion ? fullCommand : ''
  )
  const [isTypingComplete, setIsTypingComplete] = useState(Boolean(shouldReduceMotion))
  const hasStartedRef = useRef(false)

  // Typing effect untuk tab terminal
  useEffect(() => {
    if (shouldReduceMotion) return
    if (hasStartedRef.current) return
    hasStartedRef.current = true

    let index = 0
    const intervalId = setInterval(() => {
      index++
      setDisplayedCommand(fullCommand.slice(0, index))
      if (index >= fullCommand.length) {
        clearInterval(intervalId)
        setIsTypingComplete(true)
      }
    }, 85)

    return () => clearInterval(intervalId)
  }, [shouldReduceMotion])

  return (
    <BentoCard variant="dark" className={`flex flex-col justify-between ${className}`}>
      {/* Header dengan Tab Switcher Konsol */}
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3 mb-4">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-zinc-400">
            {activeTab === 'endpoint' ? (
              <>
                <Server className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
                <span>{t('visualCards.endpoint.tag')}</span>
              </>
            ) : (
              <>
                <Terminal className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
                <span>{t('visualCards.terminal.tag')}</span>
              </>
            )}
          </div>

          {/* Tab Switcher Interaktif */}
          <div
            role="tablist"
            aria-label="Pilih Konsol Pengembang"
            className="flex items-center gap-1 rounded-xl bg-black/50 p-1 border border-white/10"
          >
            <button
              role="tab"
              type="button"
              id="tab-endpoint"
              aria-selected={activeTab === 'endpoint'}
              aria-controls="panel-endpoint"
              onClick={() => setActiveTab('endpoint')}
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-medium transition-all ${
                activeTab === 'endpoint'
                  ? 'bg-indigo-brand text-white shadow-xs'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              API
            </button>
            <button
              role="tab"
              type="button"
              id="tab-terminal"
              aria-selected={activeTab === 'terminal'}
              aria-controls="panel-terminal"
              onClick={() => setActiveTab('terminal')}
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-medium transition-all ${
                activeTab === 'terminal'
                  ? 'bg-indigo-brand text-white shadow-xs'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              CLI
            </button>
          </div>
        </div>

        {/* Judul & Deskripsi sesuai tab aktif */}
        <h3 className="font-display text-xl font-bold text-white md:text-2xl">
          {activeTab === 'endpoint'
            ? t('visualCards.endpoint.title')
            : t('visualCards.terminal.title')}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          {activeTab === 'endpoint'
            ? t('visualCards.endpoint.desc')
            : t('visualCards.terminal.desc')}
        </p>
      </div>

      {/* Konten Tab Interaktif */}
      <div className="mt-5">
        {activeTab === 'endpoint' ? (
          <div
            id="panel-endpoint"
            role="tabpanel"
            aria-labelledby="tab-endpoint"
            className="space-y-2.5"
          >
            {/* URL Bar Mockup */}
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0a0b10] px-3.5 py-2 font-mono text-xs shadow-xs">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-indigo-brand/20 border border-indigo-brand/40 px-2 py-0.5 font-bold text-indigo-300 text-[11px]">
                  GET
                </span>
                <span className="text-zinc-300 font-medium truncate">/api/v1/health</span>
              </div>
              <span className="rounded-full bg-mint/20 border border-mint/40 px-2.5 py-0.5 text-[10px] font-bold text-mint flex items-center gap-1">
                <Check className="h-3 w-3" aria-hidden="true" /> 200 OK
              </span>
            </div>

            {/* JSON Response */}
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#08090d] p-3 font-mono text-[11px] text-white/90">
              <div className="flex items-center justify-between text-[10px] text-zinc-400 pb-1.5 mb-1.5 border-b border-white/10">
                <span>application/json</span>
                <span className="text-mint font-medium flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse" />
                  service: online
                </span>
              </div>
              <pre className="text-white/85 leading-relaxed overflow-x-auto">
{`{
  "status": "success",
  "data": {
    "engine": "Laravel 11",
    "db": "MySQL connected"
  }
}`}
              </pre>
            </div>
          </div>
        ) : (
          <div
            id="panel-terminal"
            role="tabpanel"
            aria-labelledby="tab-terminal"
            className="overflow-hidden rounded-xl border border-white/10 bg-[#08090d] shadow-inner"
          >
            {/* Chrome Bar Terminal */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0a0b10] px-3 py-2 text-[10px] font-mono text-zinc-400">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80 inline-block" />
                <span className="h-2.5 w-2.5 rounded-full bg-sun/80 inline-block" />
                <span className="h-2.5 w-2.5 rounded-full bg-mint/80 inline-block" />
              </div>
              <span>bash - 80x24</span>
            </div>

            {/* Area Terminal CLI */}
            <div className="p-3 font-mono text-xs">
              <div className="flex items-center gap-2 text-zinc-400">
                <span className="text-indigo-400 font-bold">$</span>
                <span className="text-white">{displayedCommand}</span>
                {!isTypingComplete && (
                  <span className="inline-block h-3.5 w-2 bg-indigo-400 animate-pulse" />
                )}
              </div>

              {isTypingComplete && (
                <div className="mt-2.5 space-y-1 text-[11px] text-zinc-300 border-t border-white/5 pt-2">
                  <div className="flex items-center gap-2 text-mint font-medium">
                    <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse" />
                    <span>INFO Server running on [http://127.0.0.1:8000]</span>
                  </div>
                  <div className="text-zinc-500">Press Ctrl+C to stop the server</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </BentoCard>
  )
}

export default DeveloperConsoleCard
