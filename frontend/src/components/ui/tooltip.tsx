"use client"

import * as React from "react"

const TooltipProvider = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>
}

const Tooltip = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = React.useState(false)

  return (
    <div 
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {React.Children.map(children, child => {
        if (React.isValidElement(child)) {
           // @ts-ignore
           return React.cloneElement(child, { open })
        }
        return child
      })}
    </div>
  )
}

const TooltipTrigger = ({ children, asChild }: { children: React.ReactNode, asChild?: boolean }) => {
  return <>{children}</>
}

const TooltipContent = ({ children, open, className }: { children: React.ReactNode, open?: boolean, className?: string }) => {
  if (!open) return null

  return (
    <div className={`absolute z-50 px-3 py-1.5 text-xs text-white bg-black rounded shadow-lg -top-2 left-1/2 transform -translate-x-1/2 -translate-y-full whitespace-nowrap ${className}`}>
      {children}
      {/* Little triangle arrow */}
      <div className="absolute top-full left-1/2 -ml-1 border-4 border-transparent border-t-black"></div>
    </div>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
