import React from 'react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { ProjectCard } from '../components/ProjectCard'
import { PROJECTS } from '../data/projects'
import { staggerContainerVariants, fadeUpVariants } from '../lib/motion'

export const ProjectsSection: React.FC = () => {
  const { t } = useTranslation()

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="relative mx-auto max-w-6xl px-4 sm:px-6 md:px-12 pt-24 sm:pt-28 pb-12 scroll-mt-0"
    >
      {/*
       * Section Header mengikuti efek fade-in halus portal (--gp-reveal) secara serentak
       * sehingga langsung terbaca sejak halaman Proyek mulai naik memenuhi layar.
       */}
      <div className="mb-8 max-w-2xl">
        <p
          data-grid-avoid
          className="font-mono text-xs font-semibold uppercase tracking-wider text-ink/60 [text-shadow:0_0_8px_var(--color-cream),0_0_18px_var(--color-cream)]"
        >
          {t('projects.tag')}
        </p>
        <h2
          id="projects-title"
          data-grid-avoid
          className="mt-2 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl [text-shadow:0_0_8px_var(--color-cream),0_0_18px_var(--color-cream)]"
        >
          {t('projects.title')}
        </h2>
        <p
          data-grid-avoid
          className="mt-3 text-base leading-relaxed text-ink/80 [text-shadow:0_0_8px_var(--color-cream),0_0_18px_var(--color-cream)]"
        >
          {t('projects.desc')}
        </p>
      </div>

      {/* Bento Grid Proyek (Featured Project membentang 2 kolom) */}
      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-30px' }}
        className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6"
      >
        {PROJECTS.map((project) => (
          <motion.div
            key={project.id}
            variants={fadeUpVariants}
            className={project.featured ? 'md:col-span-2' : ''}
          >
            <ProjectCard project={project} />
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}

export default ProjectsSection
