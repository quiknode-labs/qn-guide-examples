import React from 'react';
import { HomePage } from "@/components/HomePage";
import { Providers } from "@/components/Providers";

// Read the environment on each request, so the setup notice disappears once .env is filled in.
export const dynamic = "force-dynamic";

// What the app needs end to end (see .env.sample). Only the names reach the page, never the values.
// QUICKNODE_ENDPOINT_TOKEN is optional (leave it unset when QUICKNODE_ENDPOINT is a full URL).
const REQUIRED_ENV = [
  "QUICKNODE_ENDPOINT",
  "WALLETCONNECT_PROJECT_ID",
  "PRIVATE_KEY",
  "CONTRACT_ADDRESS",
  "SUBSCRIPTION_ID",
];

export default function Page() {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]);

  return (
    <Providers>
      <HomePage missingEnv={missing} />
    </Providers>
  );
}
