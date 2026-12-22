'use client'

import Blink from "@/components/Blink";
import { Toaster } from "sonner";

export default function Home() {
  return (
    <main>
      <Blink />
      {/* Colours come from the kit tokens in globals.css, in light and dark. */}
      <Toaster position="bottom-right" />
    </main>
  );
}
