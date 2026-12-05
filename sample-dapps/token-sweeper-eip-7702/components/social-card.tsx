"use client";

import { useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Loader2, Share2, Sparkles, TrendingUp } from "lucide-react";
import { getTokenSymbolFromAddress } from "@/lib/token-config";
import html2canvas from "html2canvas";
import { getExplorerUrl } from "@/lib/utils";
import { inlineRgbColors } from "@/qn-kit/adapters/html2canvas";
import type { SupportedChainId } from "@/types";

interface SocialCardProps {
  result: {
    tokensSwapped: number;
    totalValue: number;
    outcomeToken: string;
    chain: string;
    txHash: string;
    chainId?: SupportedChainId;
    isAtomic?: boolean;
  };
}

export default function SocialCard({ result }: SocialCardProps) {
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const outcomeTokenSymbol = getTokenSymbolFromAddress(
    result.outcomeToken,
    result.chainId || 8453
  );
  const explorerUrl = getExplorerUrl(result.txHash, result.chainId || 8453);

  const generateCardImage = async (): Promise<Blob | null> => {
    if (!cardRef.current) return null;

    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
        allowTaint: true,
        width: cardRef.current.offsetWidth,
        height: cardRef.current.offsetHeight,
        // The kit's colour tokens are oklch(); html2canvas 1.4 can't parse them.
        onclone: inlineRgbColors,
      });

      return new Promise((resolve) => {
        canvas.toBlob(
          (blob) => {
            resolve(blob);
          },
          "image/png",
          1.0
        );
      });
    } catch (error) {
      console.error("Error generating image:", error);
      return null;
    }
  };

  const handleDownload = async () => {
    setDownloading(true);

    try {
      const imageBlob = await generateCardImage();
      if (imageBlob) {
        const url = URL.createObjectURL(imageBlob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `token-sweeper-${
          result.tokensSwapped
        }-tokens-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Error downloading image:", error);
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    const atomicText = result.isAtomic
      ? `in a single transaction`
      : `using multiple transactions`;

    const tweetText = `Just cleaned up ${
      result.tokensSwapped
    } dust tokens from my wallet ${atomicText} with @TokenSweeperApp! ✨ #DeFi #${
      result.chain
    }${result.isAtomic ? " #EIP7702" : ""}`;

    const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      tweetText
    )}`;
    window.open(tweetUrl, "_blank");
  };

  const rule = { borderColor: "color-mix(in srgb, currentColor 25%, transparent)" };

  return (
    <div className="grid gap-6">
      <Card
        ref={cardRef}
        className="overflow-hidden border-primary bg-primary text-primary-foreground"
      >
        <div className="grid gap-6">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm">
              <Sparkles className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              Token sweeper
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.075em]">{result.chain}</span>
          </div>

          <h2 className="qn-section__title">Wallet dust cleared</h2>

          <div className="grid grid-cols-2 gap-6 border-y py-5" style={rule}>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.075em]">Tokens swapped</div>
              <div className="mt-1 text-[28px] leading-tight tabular-nums">{result.tokensSwapped}</div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.075em]">Total value</div>
              <div className="mt-1 text-[28px] leading-tight tabular-nums">${result.totalValue.toFixed(2)}</div>
            </div>
          </div>

          <div className="grid gap-1">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              <span>
                for ${result.totalValue.toFixed(2)} worth of {outcomeTokenSymbol}
              </span>
            </div>
            {result.isAtomic && (
              <div className="text-sm">
                <a
                  href={explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4"
                >
                  In one transaction
                </a>{" "}
                on {result.chain}
              </div>
            )}
          </div>

          <div className="text-[13px]">Powered by TokenSweeper</div>
        </div>
      </Card>

      <div className="flex justify-center gap-3">
        <Button
          variant="secondary"
          onClick={handleDownload}
          disabled={downloading}
          className="max-w-xs flex-1"
        >
          {downloading ? (
            <>
              <Loader2 className="animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Download />
              Download PNG
            </>
          )}
        </Button>

        <Button onClick={handleShare} className="max-w-xs flex-1">
          <Share2 />
          Share on X
        </Button>
      </div>
    </div>
  );
}
