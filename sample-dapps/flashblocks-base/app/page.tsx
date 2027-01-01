import { ComparisonPanel } from "@/components/comparison-panel"
import { CTASection } from "@/components/cta-section"
import { QnAlert } from "@/qn-kit/react"
import { QUICKNODE_LINKS } from "@/lib/constants"

export default function Home() {
  return (
    <div className="grid grid-cols-1 gap-8">
      <QnAlert
        tone="warning"
        title="Historical demo"
        action={
          <a className="qn-btn qn-btn--secondary qn-btn--size-xs" href={QUICKNODE_LINKS.DOCS} target="_blank" rel="noopener noreferrer">
            Denim migration guide
          </a>
        }
      >
        This app recorded how preconfirmed and canonical inclusion differed on Base Sepolia before Denim. Flashblocks
        were retired on Base Sepolia and Mainnet; current apps read canonical state.
      </QnAlert>

      {/* Main Comparison */}
      <fieldset disabled className="min-w-0 border-0 p-0 m-0">
        <ComparisonPanel />
      </fieldset>

      {/* Call to Action */}
      <CTASection />
    </div>
  )
}
