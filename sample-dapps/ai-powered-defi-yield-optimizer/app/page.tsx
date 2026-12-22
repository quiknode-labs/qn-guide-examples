import Optimizer from "./optimizer"

export default function Home() {
  return <Optimizer aiEnabled={Boolean(process.env.ANTHROPIC_API_KEY?.trim())} />
}
