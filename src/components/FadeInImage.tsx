import { useCallback, useState, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface Props extends ComponentProps<'img'> {
  /** Decoration drawn behind the photo until it has loaded or failed, then removed. */
  loadingLayer?: ReactNode
}

// An image that fades in once loaded. Give its parent the ivory surface, so the space shows calm
// ivory while it loads. The space itself must already be reserved (aspect ratio or absolute position),
// so nothing moves when it arrives. Also carries the hover zoom transition (scale), so cards and
// tiles only add the zoomed value.
export function FadeInImage({ className, onLoad, onError, loadingLayer, ...props }: Props) {
  const [shown, setShown] = useState(false)

  // A cached image can finish before React attaches onLoad, so check once it is in the page.
  // This runs before the first paint, so a cached image never flashes or fades.
  const checkLoaded = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete) setShown(true)
  }, [])

  return (
    <>
      {!shown && loadingLayer}
      <img
        ref={checkLoaded}
        {...props}
        onLoad={(e) => {
          setShown(true)
          onLoad?.(e)
        }}
        // A broken image is shown too (the browser's own placeholder), never left invisible.
        onError={(e) => {
          setShown(true)
          onError?.(e)
        }}
        // With reduced motion there is no fade, so nothing is hidden: the photo paints the moment the
        // browser has it, like a plain <img>, instead of waiting for the load event.
        className={cn(
          'transition-[opacity,scale] duration-(--motion-slow) ease-standard',
          shown ? 'opacity-100' : 'opacity-0 motion-reduce:opacity-100',
          className,
        )}
      />
    </>
  )
}
