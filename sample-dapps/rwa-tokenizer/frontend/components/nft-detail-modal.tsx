'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { BridgeButton } from '@/components/bridge-button'
import { getIPFSGatewayUrl, NFTMetadata } from '@/lib/ipfs'
import { X } from 'lucide-react'
import { formatTokenId, extractChainShortName, getLocalTokenId } from '@/lib/tokenId'

interface NFTDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tokenId: bigint
  metadata?: NFTMetadata
  tokenURI?: string
  onBridge: () => void
}

export function NFTDetailModal({
  open,
  onOpenChange,
  tokenId,
  metadata,
  tokenURI,
  onBridge,
}: NFTDetailModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-[22px] mb-2">
                {metadata?.name || formatTokenId(tokenId)}
              </DialogTitle>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="font-mono">
                  {extractChainShortName(tokenId)}
                </Badge>
                <span className="text-sm text-muted-foreground font-mono">
                  #{getLocalTokenId(tokenId)}
                </span>
              </div>
            </div>
          </div>
        </DialogHeader>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-6"
        >
          {/* Image */}
          {metadata?.image && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="relative group"
            >
              <img
                src={getIPFSGatewayUrl(metadata.image)}
                alt={metadata.name}
                className="relative w-full h-auto max-h-96 object-contain rounded-sm border border-border"
              />
            </motion.div>
          )}

          {/* Description */}
          {metadata?.description && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="space-y-2"
            >
              <h3 className="text-[16px]">
                Description
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {metadata.description}
              </p>
            </motion.div>
          )}

          {/* Attributes */}
          {metadata?.attributes && metadata.attributes.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="space-y-3"
            >
              <h3 className="text-[16px]">
                Attributes
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {metadata.attributes.map((attr, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className="rounded-sm border border-border p-3"
                  >
                    <p className="qn-label qn-label--muted mb-1">
                      {attr.trait_type}
                    </p>
                    <p className="text-foreground">{attr.value}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Location */}
          {metadata?.location && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="space-y-3"
            >
              <h3 className="text-[16px]">
                Location
              </h3>
              <p className="text-sm text-muted-foreground">
                {metadata.location.formatted_address}
              </p>
              <div className="rounded-sm overflow-hidden border border-border">
                <img
                  src={`https://maps.googleapis.com/maps/api/staticmap?center=${metadata.location.lat},${metadata.location.lng}&zoom=14&size=800x300&markers=color:red%7C${metadata.location.lat},${metadata.location.lng}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`}
                  alt="Asset location"
                  className="w-full h-48 object-cover"
                />
              </div>
            </motion.div>
          )}

          {/* Metadata URI */}
          {tokenURI && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="space-y-2"
            >
              <h3 className="qn-label qn-label--muted">Metadata URI</h3>
              <a
                href={getIPFSGatewayUrl(tokenURI)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] font-mono text-foreground underline underline-offset-2 break-all block hover:text-muted-foreground"
              >
                {tokenURI}
              </a>
            </motion.div>
          )}

          {/* Bridge Button */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="w-full"
          >
            <BridgeButton onClick={onBridge} className="w-full" size="lg" />
          </motion.div>
        </motion.div>
      </DialogContent>
    </Dialog>
  )
}
