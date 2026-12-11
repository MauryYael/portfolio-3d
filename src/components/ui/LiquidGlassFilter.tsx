import { useEffect } from 'react'

type NavigatorWithUAData = Navigator & {
  userAgentData?: { brands: { brand: string }[] }
}

/**
 * Filtre SVG de réfraction pour les bulles « liquid glass ».
 * Il ne marche bien que sur Chromium (Chrome, Edge) : on ajoute alors la classe
 * `lg-refract` sur <html>, et le CSS branche le filtre. Ailleurs, simple flou.
 * À placer une seule fois dans l'application.
 */
export function LiquidGlassFilter() {
  useEffect(() => {
    const uaData = (navigator as NavigatorWithUAData).userAgentData
    if (uaData?.brands.some(({ brand }) => brand === 'Chromium')) {
      document.documentElement.classList.add('lg-refract')
    }
  }, [])

  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <filter id="lg-distortion" x="0%" y="0%" width="100%" height="100%" filterUnits="objectBoundingBox">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="2" seed="11" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="2.5" result="softNoise" />
        <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="46" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}
