"use client";
import { StakingForm } from "@/components/stake/StakingForm";
import { Title } from "@/components/Title";

export default function Home() {
  return (
    <div className="mx-auto grid w-full max-w-[480px] gap-6">
      <Title />
      <StakingForm />
    </div>
  );
}
