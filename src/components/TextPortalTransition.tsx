import React, { useRef } from 'react'
import { GlyphPortal } from './ui/glyph-portal'
import { useScrollExitLock } from '../lib/useScrollExitLock'

export interface TextPortalTransitionProps {
  /**
   * Kata raksasa yang di-zoom (tetap 'PROJECT' di mode ID maupun EN).
   */
  word?: string
  /**
   * ID untuk anchor navigasi scroll.
   */
  id?: string
  /**
   * Panjang rasio scroll animasi portal (default 1.7 seperti referensi).
   */
  scrollLength?: number
  /**
   * Konten halaman lanjutan (misalnya seksi Proyek & Kontak) yang masuk mulus
   * menyatu di akhir zoom dengan gradasi fade-in hingga terkunci penuh di layar.
   */
  children?: React.ReactNode
}

// Judul raksasa "PROJECT" memakai font utama (Verdana) agar konsisten
// dengan tipografi situs. Tidak ada font eksternal yang diunduh.
const FONT_FAMILY = 'Verdana, Geneva, Arial, sans-serif'

export const TextPortalTransition: React.FC<TextPortalTransitionProps> = ({
  word = 'PROJECT',
  id = 'projects-portal',
  scrollLength = 1.7,
  children,
}) => {
  const portalRef = useRef<HTMLDivElement | null>(null)

  useScrollExitLock({
    portalRef,
    enabled: Boolean(children),
    wheelThreshold: 650,
    touchThreshold: 340,
  })

  return (
    <div
      ref={portalRef}
      id={id}
      className="relative w-full overflow-clip"
      style={{
        containerType: 'inline-size',
        fontFamily: FONT_FAMILY,
      }}
    >
      <style>{`
        /* Sembunyikan caption, touch-picker, dan teks ekstra yang tidak diperlukan */
        #${id} [data-gp-caption],
        #${id} [data-gp-touch-picker] {
          display: none !important;
        }
        /* Background animasi WebGL dipanjangkan langsung ke kata PROJECT tanpa potongan garis */
        #${id},
        #${id} section,
        #${id} [data-gp-pin] {
          background: transparent !important;
        }
        /* Pastikan layer portal tetap di bawah konten lanjutan & tidak memblokir seleksi teks konten */
        #${id} [data-gp-pin] {
          z-index: 1;
          user-select: none;
        }
        #${id} [data-gp-content] {
          z-index: 2;
          padding: 0 !important;
          display: block !important;
        }
      `}</style>

      <GlyphPortal
        word={word}
        focusChar="O"
        fontFamily={FONT_FAMILY}
        fontWeight={900}
        scrollLength={scrollLength}
        interactive={true}
        annotations={false}
        style={
          {
            '--gp-paper': 'transparent',
            '--gp-ink': '#ffffff',
            '--gp-field': '#faf7f2',
            '--gp-foreground': '#18181b',
            fontFamily: FONT_FAMILY,
          } as React.CSSProperties
        }
        background={
          /* Warna latar portal dibuat tepat krem (#faf7f2) agar menyatu mulus dengan GridPulse */
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#faf7f2',
            }}
          />
        }
      >
        {children}
      </GlyphPortal>
    </div>
  )
}

export default TextPortalTransition
