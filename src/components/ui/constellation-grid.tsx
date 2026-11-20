'use client'

import React, { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface Node {
  x: number
  y: number
  vx: number
  vy: number
  baseX: number
  baseY: number
  radius: number
  label: string
  pulse: number
}

export interface ConstellationGridProps {
  children?: React.ReactNode
  className?: string
  globalColor?: 'white' | 'dark' | 'auto'
}

export default function ConstellationGrid({
  children,
  className,
  globalColor = 'white',
}: ConstellationGridProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [isVisible, setIsVisible] = useState<boolean>(true)

  // Sync tema sistem hanya jika globalColor adalah 'auto'
  const [systemDark, setSystemDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    if (globalColor !== 'auto') return
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [globalColor])

  const isDarkMode =
    globalColor === 'dark' ? true : globalColor === 'white' ? false : systemDark

  // IntersectionObserver: Hentikan render loop dan sembunyikan kanvas saat
  // pengguna berada di section atas (Hero & Tentang) untuk menghemat GPU/baterai.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting)
      },
      {
        root: null,
        // Margin atas 0px agar kanvas segera nonaktif begitu pengguna menggulir ke atas (Hero/Tentang)
        rootMargin: '0px 0px 200px 0px',
        threshold: 0,
      },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !isVisible) return

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    let animationFrameId: number
    let width = 0
    let height = 0

    // Mouse velocity & inertial tracking
    const mouse = {
      x: -1000,
      y: -1000,
      prevX: -1000,
      prevY: -1000,
      vx: 0,
      vy: 0,
      radius: 220,
    }

    let nodes: Node[] = []

    const initNodes = () => {
      nodes = []
      const spacing = 55 // Kerapatan grid untuk koneksi visual yang kaya
      const cols = Math.ceil(width / spacing) + 1
      const rows = Math.ceil(height / spacing) + 1

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = i * spacing
          const y = j * spacing
          nodes.push({
            x,
            y,
            vx: 0,
            vy: 0,
            baseX: x,
            baseY: y,
            radius: Math.random() * 1.2 + 1.2,
            label: `${(i * 7).toString(16).toUpperCase()}:${(j * 11).toString(16).toUpperCase()}`,
            pulse: Math.random() * Math.PI * 2,
          })
        }
      }
    }

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.scale(dpr, dpr)
      initNodes()
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
    }

    const handleMouseLeave = () => {
      mouse.x = -1000
      mouse.y = -1000
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseleave', handleMouseLeave)

    let lastTime = performance.now()

    const render = (now: number) => {
      // Normalisasi dt untuk tampilan refresh rate tinggi (60Hz / 120Hz / 144Hz)
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      // Perhitungan kecepatan pergerakan kursor (mouse velocity)
      mouse.vx = (mouse.x - mouse.prevX) / (dt * 1000 || 1)
      mouse.vy = (mouse.y - mouse.prevY) / (dt * 1000 || 1)
      mouse.prevX = mouse.x
      mouse.prevY = mouse.y

      const speed = Math.sqrt(mouse.vx * mouse.vx + mouse.vy * mouse.vy)

      // Palet warna cerah/gelap (Bright mode menggunakan cream #faf7f2 & Indigo #5b5bf0)
      const bgColor = isDarkMode ? '#030407' : '#faf7f2'
      const nodeColor = isDarkMode ? '255, 255, 255' : '24, 24, 27'
      const accentColor = isDarkMode ? '56, 189, 248' : '91, 91, 240' // Sky Cyan (Dark) / Indigo (Bright)

      ctx.fillStyle = bgColor
      ctx.fillRect(0, 0, width, height)

      // Fisika Simpul (Hooke's Law Spring-Mass-Damping system)
      const SPRING_K = 18 // Kekuatan pegas untuk kembali ke titik semula
      const DAMPING = 0.82 // Redaman kecepatan

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        n.pulse += dt * 3

        // Vektor jarak kursor
        const dx = mouse.x - n.x
        const dy = mouse.y - n.y
        const dist = Math.sqrt(dx * dx + dy * dy)

        // Gaya kejut dinamis berdasarkan kecepatan ayunan kursor
        if (dist < mouse.radius && dist > 0) {
          const power = 1 - dist / mouse.radius
          const force = power * (1500 + speed * 150)
          const angle = Math.atan2(dy, dx)

          // Gaya impuls mendorong simpul menjauhi kursor
          n.vx -= Math.cos(angle) * force * dt
          n.vy -= Math.sin(angle) * force * dt
        }

        // Gaya pemulih kembali ke jangkar asal (baseX, baseY)
        const homeDx = n.baseX - n.x
        const homeDy = n.baseY - n.y

        n.vx += homeDx * SPRING_K * dt
        n.vy += homeDy * SPRING_K * dt

        // Terapkan redaman
        n.vx *= DAMPING
        n.vy *= DAMPING

        // Integrasi posisi
        n.x += n.vx * dt * 60
        n.y += n.vy * dt * 60
      }

      // Gambar Garis Sambungan Antar Simpul (Optimized Distance Culling)
      const MAX_CONN_DIST = 75
      const MAX_CONN_DIST_SQ = MAX_CONN_DIST * MAX_CONN_DIST

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]

        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j]
          const ndx = n.x - n2.x
          const ndy = n.y - n2.y
          const distSq = ndx * ndx + ndy * ndy

          if (distSq < MAX_CONN_DIST_SQ) {
            const nDist = Math.sqrt(distSq)
            const alpha = (1 - nDist / MAX_CONN_DIST) * (isDarkMode ? 0.18 : 0.11)

            ctx.strokeStyle = `rgba(${nodeColor}, ${alpha})`
            ctx.lineWidth = 0.7
            ctx.beginPath()
            ctx.moveTo(n.x, n.y)
            ctx.lineTo(n2.x, n2.y)
            ctx.stroke()
          }
        }
      }

      // Render Titik Simpul & Efek Highlight Interaktif
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        const dx = mouse.x - n.x
        const dy = mouse.y - n.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        const isNear = dist < mouse.radius

        // Denyut transparansi dasar
        const baseAlpha = isNear ? 0.95 : (isDarkMode ? 0.25 : 0.3) + Math.sin(n.pulse) * 0.1

        ctx.fillStyle = isNear
          ? `rgba(${accentColor}, ${baseAlpha})`
          : `rgba(${nodeColor}, ${baseAlpha})`

        const currentRadius = isNear
          ? n.radius * 2.2
          : n.radius + Math.sin(n.pulse) * 0.3

        ctx.beginPath()
        ctx.arc(n.x, n.y, Math.max(0.5, currentRadius), 0, Math.PI * 2)
        ctx.fill()

        // Radar spasial berdenyut pada simpul yang sangat dekat kursor (< 90px)
        if (dist < 90) {
          const pulseRing = ((n.pulse * 20) % 30) + 4
          const ringAlpha = (1 - pulseRing / 34) * 0.45

          ctx.strokeStyle = `rgba(${accentColor}, ${ringAlpha})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(n.x, n.y, pulseRing, 0, Math.PI * 2)
          ctx.stroke()

          // Hex Coordinate Readout teknis ala arsitektur backend
          ctx.font = '8px Arial, Helvetica, sans-serif'
          ctx.fillStyle = `rgba(${accentColor}, 0.9)`
          ctx.fillText(n.label, n.x + 10, n.y - 10)
        }
      }

      animationFrameId = requestAnimationFrame(render)
    }

    animationFrameId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [isDarkMode, isVisible])

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full min-h-screen',
        isDarkMode ? 'bg-[#030407] text-white' : 'bg-[#faf7f2] text-ink',
        className,
      )}
    >
      {/*
       * Canvas diposisikan fixed inset-0 agar membentang 100% penuh viewport
       * tanpa pernah terpotong saat di-scroll sampai ke ujung paling bawah halaman.
       * pointer-events-none memastikan semua tombol dan kartu tetap 100% interaktif.
       */}
      <canvas
        ref={canvasRef}
        className={cn(
          'fixed inset-0 w-full h-full pointer-events-none z-0 transition-opacity duration-300',
          isVisible ? 'opacity-100' : 'opacity-0',
        )}
      />

      {children ? (
        <div className="relative z-10 w-full h-full">{children}</div>
      ) : (
        /* Seamless overlay title untuk tampilan preview / demo */
        <div className="relative z-10 flex min-h-screen flex-col items-center justify-center text-center px-4 pointer-events-none mix-blend-difference text-white">
          <h1 className="font-mono text-6xl md:text-9xl font-black tracking-tighter uppercase leading-none">
            Constellation
          </h1>
          <p className="mt-4 font-mono text-xs md:text-sm max-w-lg opacity-70">
            High-velocity dynamic mesh. Sweep your cursor quickly across the grid to unleash kinetic shockwaves.
          </p>
        </div>
      )}
    </div>
  )
}
export { ConstellationGrid }
