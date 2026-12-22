import type React from "react"
import { ExternalLink, BookOpen, Play, Rocket } from "lucide-react"
import { QUICKNODE_LINKS } from "@/lib/constants"

export const CTASection: React.FC = () => {
  const links = [
    {
      title: "Quicknode guide",
      description: "Complete guide to implementing Flashblocks",
      url: QUICKNODE_LINKS.GUIDE,
      icon: BookOpen,
    },
    {
      title: "Flashblocks docs",
      description: "Technical documentation and API reference",
      url: QUICKNODE_LINKS.DOCS,
      icon: ExternalLink,
    },
    {
      title: "Video tutorial",
      description: "Watch step-by-step implementation",
      url: QUICKNODE_LINKS.VIDEO,
      icon: Play,
    },
    {
      title: "Try with Quicknode",
      description: "Get started with your own endpoint",
      url: QUICKNODE_LINKS.SIGNUP,
      icon: Rocket,
    },
  ]

  return (
    <section className="qn-section">
      <div className="qn-section__head">
        <h2 className="qn-section__title">Implement Flashblocks in your dapp</h2>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {links.map((link) => {
          const Icon = link.icon
          return (
            <a
              key={link.title}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="qn-card qn-card--app flex flex-col gap-2 p-4 no-underline transition-colors hover:bg-accent"
            >
              <Icon className="h-4 w-4 text-muted-foreground" aria-hidden />
              <span className="text-[16px] text-foreground">{link.title}</span>
              <span className="text-[13px] text-muted-foreground">{link.description}</span>
            </a>
          )
        })}
      </div>
    </section>
  )
}
