"use client"

import { useState } from "react"
import { PoolOverview } from "@/components/pools/pool-overview"
import { RiskAssessmentQuiz } from "@/components/quiz/risk-assessment-quiz"
import { StrategyResults } from "@/components/strategy/strategy-results"
import type { RiskProfile, OptimizedStrategy } from "@/types/strategy"
import type { DetailedPool } from "@/types/pool"

export default function Optimizer({ aiEnabled }: { aiEnabled: boolean }) {
  const [currentStep, setCurrentStep] = useState<"pools" | "quiz" | "results">("pools")
  const [riskProfile, setRiskProfile] = useState<RiskProfile | null>(null)
  const [strategy, setStrategy] = useState<OptimizedStrategy | null>(null)
  const [poolData, setPoolData] = useState<DetailedPool[]>([])

  const handlePoolsLoaded = (pools: DetailedPool[]) => {
    setPoolData(pools)
  }

  const handleStartQuiz = () => {
    setCurrentStep("quiz")
  }

  const handleQuizComplete = (profile: RiskProfile) => {
    setRiskProfile(profile)
    setCurrentStep("results")
  }

  const handleBackToPools = () => {
    setCurrentStep("pools")
    setRiskProfile(null)
    setStrategy(null)
  }

  // The page chrome (header, intro, footer) comes from QnAppShell in layout.tsx.
  return (
    <>
      {currentStep === "pools" && (
        <PoolOverview
          aiEnabled={aiEnabled}
          onStartQuiz={handleStartQuiz}
          onPoolsLoaded={handlePoolsLoaded}
        />
      )}

      {currentStep === "quiz" && (
        <RiskAssessmentQuiz
          onComplete={handleQuizComplete}
          onBack={handleBackToPools}
        />
      )}

      {currentStep === "results" && riskProfile && (
        <StrategyResults
          riskProfile={riskProfile}
          onBack={handleBackToPools}
          poolData={poolData}
        />
      )}
    </>
  );
}
