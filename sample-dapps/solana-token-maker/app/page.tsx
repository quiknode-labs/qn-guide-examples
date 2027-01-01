'use client'

import Minter from "@/components/Minter";
import { Toaster } from "sonner";

export default function Home() {
  return (
    <main>
      <Minter />
      {/* Colours come from the kit tokens in globals.css, in light and dark. */}
      <Toaster position="bottom-right" />
    </main>
  );
}
