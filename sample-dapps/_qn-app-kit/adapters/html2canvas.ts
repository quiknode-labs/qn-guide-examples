// Quicknode sample app kit: html2canvas colour fix. Edit sample-dapps/_qn-app-kit/ and run: node scripts/sync-qn-app-kit.mjs --all
// Copied only into apps that depend on html2canvas.
//
//   html2canvas(node, { onclone: (doc, el) => inlineRgbColors(doc, el) })
//
// html2canvas 1.4 only parses rgb()/hsl() colours and throws on oklch(), which the Quicknode
// kit tokens resolve to. Pass this as html2canvas's `onclone`: it rewrites every colour the
// renderer reads on the cloned page (html, body and the captured subtree) as rgba(), using a
// 1x1 canvas to convert. The live page is untouched.
const COLOR_PROPS = [
  "color",
  "background-color",
  "border-top-color",
  "border-right-color",
  "border-bottom-color",
  "border-left-color",
  "outline-color",
  "text-decoration-color",
] as const

const UNSUPPORTED = /oklch|oklab|lab\(|lch\(|color-mix|color\(/

let ctx: CanvasRenderingContext2D | null | undefined

function toRgba(value: string): string {
  if (!UNSUPPORTED.test(value)) return value
  if (ctx === undefined) {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 1
    ctx = canvas.getContext("2d", { willReadFrequently: true })
  }
  if (!ctx) return value
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = "#000"
  ctx.fillStyle = value
  ctx.fillRect(0, 0, 1, 1)
  // Indexed, not destructured: apps whose tsconfig has no target (ES5) reject iterating ImageData.
  const d = ctx.getImageData(0, 0, 1, 1).data
  const r = d[0], g = d[1], b = d[2], a = d[3]
  return `rgba(${r}, ${g}, ${b}, ${+(a / 255).toFixed(3)})`
}

function inline(el: Element, win: Window) {
  const style = (el as HTMLElement).style
  if (!style) return
  const computed = win.getComputedStyle(el)
  for (const prop of COLOR_PROPS) {
    const value = computed.getPropertyValue(prop)
    const rgba = toRgba(value)
    if (rgba !== value) style.setProperty(prop, rgba)
  }
  if (UNSUPPORTED.test(computed.boxShadow)) style.setProperty("box-shadow", "none")
}

export function inlineRgbColors(doc: Document, root: HTMLElement) {
  const win = doc.defaultView ?? window
  inline(doc.documentElement, win)
  if (doc.body) inline(doc.body, win)
  inline(root, win)
  root.querySelectorAll("*").forEach((el) => inline(el, win))
}
