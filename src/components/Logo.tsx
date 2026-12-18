import { cn } from '@/lib/utils'

interface Props {
  /** red on white (used everywhere now); white is kept for dark photography if ever needed. */
  variant?: 'red' | 'white'
  className?: string
}

// The only place that knows the logo files. Never recolour or redraw them.
// Size it by height only, so the file's own shape sets the width.
// Clear space (CLAUDE.md): keep at least 2/3 of the logo's height free on every side.
const logos = {
  red: { src: '/brand/knight-frank-logo-red.svg', width: 158, height: 65 },
  white: { src: '/brand/knight-frank-logo-white.png', width: 1331, height: 496 },
}

export function Logo({ variant = 'red', className }: Props) {
  const { src, width, height } = logos[variant]
  // width and height reserve the right shape before the file loads; CSS sets the real size.
  return <img src={src} width={width} height={height} alt="Knight Frank" className={cn('h-7 w-auto', className)} />
}
