import React from 'react'
import { HeroSection } from '../sections/HeroSection'
import { AboutSection } from '../sections/AboutSection'
import { TextPortalTransition } from '../components/TextPortalTransition'
import { ProjectsSection } from '../sections/ProjectsSection'
import { ContactSection } from '../sections/ContactSection'
import { TopoBackground } from '../components/TopoBackground'
import { GridPulse } from '../components/ui/grid-pulse'

/*
 * Layout Halaman Beranda — Alur Visual:
 *
 *  ┌────────────────────────────────────────────────────────┐
 *  │  AREA GELAP / HITAM (Full-Bleed #08090d, z-20)        │
 *  │  ┌──────────────────────────────────────────────────┐  │
 *  │  │  TopoBackground (tone="cream", WebGL GPU 60fps)  │  │
 *  │  │  Satu background animasi kontinyu dari atas ke   │  │
 *  │  │  bawah, menyelimuti Hero, Tentang & Portal!     │  │
 *  │  └──────────────────────────────────────────────────┘  │
 *  │                                                        │
 *  │  1. HeroSection          (Page Paling Atas - Hitam)    │
 *  │  2. AboutSection         (Tentang & Keahlian - Hitam)  │
 *  │  3. TextPortalTransition (Kata "PROJECT" Zoom Menembus)│
 *  │     └── children (Fade-In --gp-reveal -> Terkunci!):   │
 *  │         ┌──────────────────────────────────────────┐   │
 *  │         │  AREA TERANG (#faf7f2 / bg-cream)        │   │
 *  │         │  4. ProjectsSection (Proyek Bento Grid)  │   │
 *  │         │  5. ContactSection  (Kontak & Footer)    │   │
 *  │         │  Background: GridPulse Color-Spectrum    │   │
 *  │         └──────────────────────────────────────────┘   │
 *  └────────────────────────────────────────────────────────┘
 */
export const HomePage: React.FC = () => {
  return (
    <div className="flex flex-col">
      {/* ── AREA UTAMA (Hero + Tentang + Portal Transisi ke Proyek & Kontak) ── */}
      {/*
       * overflow-clip memotong TopoBackground agar tidak bocor di luar kontainer,
       * sambil menjaga seluruh elemen sticky (TopoBackground & GlyphPortal) tetap bekerja.
       */}
      <div className="relative z-20 w-full overflow-clip bg-[#08090d] text-white">
        {/* Background animasi kontinyu untuk area gelap (Hero -> About -> Portal) */}
        <div className="sticky top-0 h-screen w-full pointer-events-none -mb-[100vh] z-0 overflow-hidden">
          <TopoBackground
            tone="cream"
            opacity={0.28}
            speed={0.6}
            interactive={true}
            className="w-full h-full"
          />
        </div>

        {/* Konten Utama */}
        <div className="relative z-10 flex flex-col">
          <HeroSection />
          <AboutSection />

          {/*
           * TextPortalTransition membungkus langsung AREA TERANG sebagai children:
           * - Zoom huruf "O" membuka penuh layar ke warna krem pada prog = 0.78
           * - Halaman Proyek + GridPulse langsung naik menyatu & memudar halus (0 -> 1)
           *   hingga terkunci rapat tepat di atas layar tanpa jeda ruang kosong.
           */}
          <TextPortalTransition word="PROJECT" id="projects-portal" scrollLength={1.7}>
            <div className="relative w-full overflow-hidden bg-cream text-ink">
              <GridPulse cell={24} reach={2.6} ambient={3} className="z-0" />
              <div className="relative z-10">
                <ProjectsSection />
                <ContactSection />
              </div>
            </div>
          </TextPortalTransition>
        </div>
      </div>
    </div>
  )
}

export default HomePage
