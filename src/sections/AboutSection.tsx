import React from 'react'
import { motion } from 'motion/react'
import { Database, Server, GraduationCap, MapPin, Code2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { BentoCard } from '../components/BentoCard'
import { TechSticker } from '../components/TechSticker'
import { DeveloperConsoleCard } from '../components/DeveloperConsoleCard'
import { ERDCard } from '../components/ERDCard'
import { TechMarquee } from '../components/TechMarquee'
import { SKILLS } from '../data/skills'
import { staggerContainerVariants, fadeUpVariants } from '../lib/motion'

export const AboutSection: React.FC = () => {
  const { t } = useTranslation()

  const coreSkills = SKILLS.filter((s) => s.status === 'core')
  const learningSkills = SKILLS.filter((s) => s.status === 'learning')

  return (
    /*
     * Section Tentang & Keahlian:
     * Menyatu dalam satu kanvas latar belakang animasi topografi yang sama
     * dengan HeroSection di atas dan TextPortalTransition di bawah.
     */
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative w-full text-white py-20 md:py-28 scroll-mt-20"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 md:px-12">
        {/* Section Header */}
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-400">
            {t('about.tag')}
          </p>
          <h2
            id="about-title"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-white md:text-4xl"
          >
            {t('about.title')}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-300">
            {t('about.desc')}
          </p>
        </div>

        {/* Bento Grid Layout Terpadu (4 Kartu Terfokus Berbasis Dark Glassmorphism) */}
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 gap-6 md:grid-cols-3"
        >
          {/* Row 1, Card 1 (2 Kolom): Narasi Rekayasa Backend & Profil Mahasiswa POLIJE */}
          <motion.div variants={fadeUpVariants} className="md:col-span-2">
            <BentoCard
              variant="dark"
              className="flex min-h-[300px] flex-col justify-between h-full"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 mb-4">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-1 font-mono text-xs font-medium text-white">
                    <Server className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
                    <span>{t('about.cardProfileTag')}</span>
                  </div>

                  <div className="flex items-center gap-1.5 font-mono text-xs text-zinc-400">
                    <MapPin className="h-3.5 w-3.5 text-coral shrink-0" aria-hidden="true" />
                    <span>{t('about.location')}</span>
                  </div>
                </div>

                <h3 className="font-display text-2xl font-bold text-white md:text-3xl">
                  {t('about.cardProfileTitle')}
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300 md:text-base">
                  {t('about.cardProfileDesc')}
                </p>
              </div>

              {/* 3 Metric & Status Highlights */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5 pt-4 border-t border-white/10">
                <div className="inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 font-mono text-xs text-zinc-200">
                  <GraduationCap className="h-3.5 w-3.5 text-indigo-400 shrink-0" aria-hidden="true" />
                  <span>{t('about.academicTitle')}</span>
                </div>

                <div className="inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 font-mono text-xs text-zinc-200">
                  <Code2 className="h-3.5 w-3.5 text-coral shrink-0" aria-hidden="true" />
                  <span>Clean Architecture & Relational DB</span>
                </div>

                <div className="inline-flex items-center gap-2 rounded-xl bg-mint/10 border border-mint/20 px-3 py-1.5 font-mono text-xs text-mint">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse" aria-hidden="true" />
                  <span>{t('about.availabilityStatus')}</span>
                </div>
              </div>
            </BentoCard>
          </motion.div>

          {/* Row 1, Card 2 (1 Kolom): Developer Console Interaktif (API Endpoint + Artisan Terminal) */}
          <motion.div variants={fadeUpVariants} className="md:col-span-1">
            <DeveloperConsoleCard className="h-full min-h-[300px]" />
          </motion.div>

          {/* Row 2, Card 3 (2 Kolom): Arsitektur Data & Skema ERD Interaktif */}
          <motion.div variants={fadeUpVariants} className="md:col-span-2">
            <ERDCard className="h-full min-h-[300px]" />
          </motion.div>

          {/* Row 2, Card 4 (1 Kolom): Matriks Ekosistem Teknologi Inti & Eksplorasi */}
          <motion.div variants={fadeUpVariants} id="skills" className="md:col-span-1 scroll-mt-20">
            <BentoCard
              variant="dark"
              className="flex min-h-[300px] flex-col justify-between h-full"
            >
              <div>
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-zinc-400 border-b border-white/10 pb-3 mb-4">
                  <Database className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
                  <span>{t('about.cardSkillsTag')}</span>
                </div>

                <h3 className="font-display text-xl font-bold text-white md:text-2xl">
                  {t('about.cardSkillsTitle')}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  {t('about.cardSkillsDesc')}
                </p>

                {/* Core Stack */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {coreSkills.map((skill) => (
                    <TechSticker key={skill.id} skill={skill} size="sm" />
                  ))}
                </div>
              </div>

              {/* Learning / Exploration Stack */}
              <div className="mt-6 border-t border-white/10 pt-4">
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse" aria-hidden="true" />
                  <span className="font-mono text-xs font-medium text-zinc-400">
                    {t('about.cardLearningTag')}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {learningSkills.map((skill) => (
                    <TechSticker key={skill.id} skill={skill} size="sm" />
                  ))}
                </div>
              </div>
            </BentoCard>
          </motion.div>
        </motion.div>

        {/* Marquee Ikon Teknologi Berjalan Halus di Bawah */}
        <motion.div
          variants={fadeUpVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-10"
        >
          <TechMarquee dark={true} />
        </motion.div>
      </div>
    </section>
  )
}

export default AboutSection
