'use client'

import { Button } from '@/components/ui/button'
import { ArrowRightLeft } from 'lucide-react'

interface BridgeButtonProps {
  onClick: (e?: React.MouseEvent) => void
  className?: string
  size?: 'default' | 'sm' | 'lg'
}

export function BridgeButton({ onClick, className, size = 'default' }: BridgeButtonProps) {
  return (
    <div className={className}>
      <Button onClick={onClick} size={size} variant="secondary" className="w-full">
        <ArrowRightLeft className="h-4 w-4" aria-hidden />
        Bridge to another chain
      </Button>
    </div>
  )
}
