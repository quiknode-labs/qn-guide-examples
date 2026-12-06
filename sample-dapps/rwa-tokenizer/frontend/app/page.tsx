'use client'

import Link from "next/link";
import { motion } from "framer-motion";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  fadeInUp,
  staggerContainer,
  staggerItem,
} from "@/lib/animations";

export default function Home() {
  return (
    <>
      <Navigation />
      <motion.div
        className="space-y-8"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        {/* Hero Section */}
        <motion.div className="space-y-2" variants={staggerItem}>
          <h2 className="text-[22px] leading-tight">Tokenize real world assets</h2>
          <p className="max-w-2xl text-[16px] text-muted-foreground">
            Tokenize, bridge, and trade real world assets across chains
          </p>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div className="flex flex-wrap gap-3" variants={staggerItem}>
          <Button asChild>
            <Link href="/mint">Mint RWA token</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/assets">View my assets</Link>
          </Button>
        </motion.div>

        {/* Feature Cards */}
        <motion.div className="grid gap-4 md:grid-cols-2" variants={staggerContainer}>
          <motion.div variants={staggerItem}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>No-code minting</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Mint RWA tokens with custom attributes and IPFS metadata
                  storage in minutes
                </CardDescription>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={staggerItem}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Cross-chain bridge</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Bridge your assets seamlessly across all EVM chains
                  using LayerZero omnichain technology
                </CardDescription>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Additional Info */}
        <motion.p
          className="flex items-center gap-2 text-[13px] text-muted-foreground"
          variants={fadeInUp}
        >
          Powered by Quicknode and LayerZero
        </motion.p>
      </motion.div>
    </>
  );
}
