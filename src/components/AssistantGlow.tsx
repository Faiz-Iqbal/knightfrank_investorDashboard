// A faint red halo that pulses slowly round the search bar. It is exactly the bar's size and sits
// behind it, so the shadow shows only outside the border. Purely decorative: hidden from screen
// readers and from the pointer. Colour, reach, strength and speed live in tokens.css.
export function AssistantGlow() {
  return <span aria-hidden="true" className="assistant-glow pointer-events-none absolute inset-0" />
}
