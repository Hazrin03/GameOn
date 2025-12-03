'use client'

import Image from 'next/image'
import { User } from 'lucide-react'
import { useState } from 'react'

interface AvatarProps {
  src: string | null
  alt: string
  size?: number
  className?: string
}

export function Avatar({ src, alt, size = 40, className = '' }: AvatarProps) {
  const [error, setError] = useState(false)

  if (!src || error) {
    return (
      <div 
        className={`flex items-center justify-center bg-gray-700 rounded-full ${className}`}
        style={{ width: size, height: size }}
      >
        <User size={size * 0.6} className="text-gray-400" />
      </div>
    )
  }

  return (
    <div 
      className={`relative rounded-full overflow-hidden ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        onError={() => setError(true)}
      />
    </div>
  )
}
