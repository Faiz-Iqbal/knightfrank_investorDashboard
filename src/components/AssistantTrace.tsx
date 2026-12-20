// A red dash that travels round the search bar's border. It lies exactly over the bar's 1px border
// (inset -1px) and is purely decorative: hidden from screen readers and from the pointer, so it
// never blocks a click. Colour, speed and dash length live in tokens.css. With reduced motion it is
// hidden, which leaves the plain black border.
export function AssistantTrace() {
  return (
    <svg aria-hidden="true" focusable="false" className="assistant-trace pointer-events-none absolute -inset-px size-[calc(100%+2px)] motion-reduce:hidden">
      <rect x="0" y="0" width="100%" height="100%" pathLength="100" />
    </svg>
  )
}
