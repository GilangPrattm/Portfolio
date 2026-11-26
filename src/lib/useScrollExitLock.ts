import { useEffect, type RefObject } from 'react'

export interface ScrollExitLockOptions {
  /** Elemen pembungkus portal (misalnya #projects-portal). */
  portalRef: RefObject<HTMLDivElement | null>
  /** Selektor konten di dalam portal yang menjadi titik kunci atas (lockY). */
  contentSelector?: string
  /** Aktifkan mekanisme kunci scroll (default: true). */
  enabled?: boolean
  /** Akumulasi putaran wheel / trackpad (px) ke atas sebelum kunci terbuka. */
  wheelThreshold?: number
  /** Akumulasi geseran jari layar sentuh (px) ke atas sebelum kunci terbuka. */
  touchThreshold?: number
}

/**
 * Custom hook yang menahan batas atas halaman Proyek lebih lama saat pengguna
 * menggulir ke atas (mouse wheel, touchpad, maupun sentuhan layar HP), tanpa
 * UI tambahan dan tanpa memicu re-render React.
 */
export function useScrollExitLock({
  portalRef,
  contentSelector = '[data-gp-content]',
  enabled = true,
  wheelThreshold = 650,
  touchThreshold = 340,
}: ScrollExitLockOptions): void {
  useEffect(() => {
    const portalEl = portalRef.current
    if (!enabled || !portalEl) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reducedMotion.matches) return

    const getContentEl = () => portalEl.querySelector<HTMLElement>(contentSelector)
    const getLockY = (): number | null => {
      const content = getContentEl()
      if (!content) return null
      return Math.round(window.scrollY + content.getBoundingClientRect().top)
    }

    let isArmed = false
    let unlocked = false
    let exitCharge = 0
    let resetTimer = 0
    let bypassUntil = 0
    let arrivedFromBelowAt = 0
    let lastWheelAt = 0
    let lastGestureAt = 0
    let lastTouchY: number | null = null
    let lastScrollY = window.scrollY

    const resetCharge = () => {
      window.clearTimeout(resetTimer)
      exitCharge = 0
    }

    const scheduleReset = () => {
      window.clearTimeout(resetTimer)
      resetTimer = window.setTimeout(() => {
        exitCharge = 0
      }, 1500)
    }

    const unlockAndRelease = (nudgePx: number) => {
      const lockY = getLockY()
      unlocked = true
      isArmed = false
      resetCharge()
      if (lockY !== null && window.scrollY >= lockY - 2) {
        window.scrollTo({
          top: Math.max(0, lockY - nudgePx),
          behavior: 'instant',
        })
      }
    }

    // Izinkan klik tombol navigasi Navbar / anchor di atas portal melewati kunci tanpa hambatan
    const onDocumentClick = (e: MouseEvent) => {
      const target = e.target as Element | null
      const trigger = target?.closest<HTMLElement>('a[href], header button')
      if (!trigger) return

      const href = trigger.getAttribute('href') || ''
      const hashIdx = href.indexOf('#')
      const hash = hashIdx >= 0 ? href.slice(hashIdx + 1) : ''

      // Klik menuju #projects tetap mengaktifkan kunci, sedangkan ke atas (#about, Beranda, dst.) langsung lolos
      if (hash === 'projects' || hash === 'contact') return

      const lockY = getLockY()
      const targetEl = hash ? document.getElementById(hash) : null
      const targetTop = targetEl ? window.scrollY + targetEl.getBoundingClientRect().top : 0

      if (trigger.closest('header') || (lockY !== null && targetTop < lockY - 12)) {
        bypassUntil = performance.now() + 1400
        unlocked = true
        isArmed = false
        resetCharge()
      }
    }

    const onScroll = () => {
      const lockY = getLockY()
      if (lockY === null) return

      const y = window.scrollY
      const now = performance.now()

      if (now < bypassUntil) {
        if (y < lockY - 120) {
          bypassUntil = 0
        }
        lastScrollY = y
        return
      }

      // 1. Jika pengguna turun dari atas/portal dan mendarat di halaman Proyek -> aktifkan kunci
      if (lastScrollY < lockY - 24 && y >= lockY - 2) {
        isArmed = true
        unlocked = false
        resetCharge()
      } else if (y >= lockY + 24) {
        // Pengguna menggulir ke bawah membaca Proyek/Kontak -> kunci siap menangkap saat naik lagi
        isArmed = true
        unlocked = false
        if (exitCharge > 0) resetCharge()
      } else if (y < lockY - 24) {
        // Sudah keluar cukup jauh ke atas (kembali ke animasi portal)
        isArmed = false
        unlocked = false
        if (exitCharge > 0) resetCharge()
      } else if (isArmed && !unlocked && y < lockY - 1) {
        // 2. Jika tergelincir melewati lockY karena momentum fling HP / inersia -> tahan di lockY
        if (now - lastGestureAt < 1500) {
          if (lastScrollY > lockY + 40) {
            arrivedFromBelowAt = now
          }
          window.scrollTo({ top: lockY, behavior: 'instant' })
          lastScrollY = lockY
          return
        }
        // Pengguliran manual scrollbar / keyboard Home-PageUp -> biarkan keluar bebas
        isArmed = false
        resetCharge()
      }

      lastScrollY = y
    }

    const onWheel = (e: WheelEvent) => {
      const lockY = getLockY()
      if (lockY === null) return

      const now = performance.now()
      if (now < bypassUntil) return

      const deltaPx =
        e.deltaMode === 1
          ? e.deltaY * 32
          : e.deltaMode === 2
            ? e.deltaY * window.innerHeight
            : e.deltaY

      lastGestureAt = now

      if (deltaPx >= 0) {
        if (exitCharge > 0) resetCharge()
        lastWheelAt = now
        return
      }

      const y = window.scrollY

      if (isArmed && !unlocked && y <= lockY + 140 && y + deltaPx <= lockY) {
        e.preventDefault()

        const wheelGap = now - lastWheelAt
        lastWheelAt = now

        const cameFastFromDeep = y > lockY + 40
        if (cameFastFromDeep) {
          arrivedFromBelowAt = now
        }

        if (y > lockY) {
          window.scrollTo({ top: lockY, behavior: 'instant' })
          lastScrollY = lockY
        }

        // Serap sisa ekor inersia touchpad sesaat setelah mendarat kencang dari bawah
        if (cameFastFromDeep) {
          return
        }
        if (arrivedFromBelowAt > 0 && now - arrivedFromBelowAt < 550 && wheelGap < 60 && exitCharge === 0) {
          return
        }

        exitCharge += Math.abs(deltaPx)

        if (exitCharge >= wheelThreshold) {
          unlockAndRelease(28)
        } else {
          scheduleReset()
        }
      } else {
        lastWheelAt = now
      }
    }

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        lastTouchY = null
        return
      }
      lastTouchY = e.touches[0].clientY
      lastGestureAt = performance.now()
    }

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1 || lastTouchY === null) return

      const lockY = getLockY()
      if (lockY === null) return

      const now = performance.now()
      if (now < bypassUntil) return

      const currentY = e.touches[0].clientY
      const fingerDownDelta = currentY - lastTouchY
      lastTouchY = currentY
      lastGestureAt = now

      if (fingerDownDelta <= 0) {
        if (exitCharge > 0) resetCharge()
        return
      }

      const y = window.scrollY
      if (isArmed && !unlocked && y <= lockY + 3) {
        e.preventDefault()
        if (y !== lockY) {
          window.scrollTo({ top: lockY, behavior: 'instant' })
          lastScrollY = lockY
        }

        exitCharge += fingerDownDelta

        if (exitCharge >= touchThreshold) {
          unlockAndRelease(14)
        } else {
          scheduleReset()
        }
      }
    }

    const onTouchEnd = () => {
      lastTouchY = null
      lastGestureAt = performance.now()
    }

    const initialLockY = getLockY()
    if (initialLockY !== null && window.scrollY >= initialLockY - 2) {
      isArmed = true
    }

    document.addEventListener('click', onDocumentClick, { capture: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })

    return () => {
      window.clearTimeout(resetTimer)
      document.removeEventListener('click', onDocumentClick, { capture: true })
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [portalRef, contentSelector, enabled, wheelThreshold, touchThreshold])
}

export default useScrollExitLock
