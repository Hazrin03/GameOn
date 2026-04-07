'use client'

import { useState, useRef } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { validateImage } from '@/lib/utils/image-upload'
import { uploadAvatar } from '@/app/(protected)/profile/actions'
import { Upload, Loader2 } from 'lucide-react'

interface AvatarUploadProps {
  currentUrl: string | null
  username: string
  disabled?: boolean
}

export function AvatarUpload({ currentUrl, username, disabled = false }: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return
    const file = e.target.files?.[0]
    if (!file) return

    // Validate
    const validation = validateImage(file)
    if (!validation.valid) {
      setError(validation.error || 'Invalid file')
      return
    }
    setError(null)

    // Upload
    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const result = await uploadAvatar(formData)
      if (result.error) {
        setError(result.error)
      }
    } catch (err) {
      setError('Upload failed')
    } finally {
      setIsUploading(false)
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div className="flex flex-col items-center space-y-4 p-6 bg-gray-800 rounded-lg border border-gray-700">
      <div 
        className={`relative group ${disabled ? 'cursor-default' : 'cursor-pointer'}`} 
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <Avatar 
          src={currentUrl} 
          alt={username} 
          size={120} 
          className={`border-4 border-gray-700 transition-opacity ${isUploading ? 'opacity-50' : (!disabled ? 'group-hover:opacity-80' : '')}`} 
        />
        {!disabled && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
             <Upload className="text-white drop-shadow-lg" size={32} />
          </div>
        )}
        {isUploading && (
           <div className="absolute inset-0 flex items-center justify-center">
             <Loader2 className="text-primary-500 animate-spin" size={40} />
           </div>
        )}
      </div>

      {!disabled && (
        <div className="text-center">
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="text-sm font-medium text-primary-400 hover:text-primary-300"
          >
            Change Avatar
          </button>
          <p className="text-xs text-gray-500 mt-1">Max 2MB (JPG, PNG, WebP)</p>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-400">{error}</p>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  )
}
