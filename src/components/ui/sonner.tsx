"use client"

import { Toaster as Sonner, ToasterProps } from "sonner"
import { usePreferencesStore } from "@/stores/preferences/preferences-provider"

const Toaster = ({ ...props }: ToasterProps) => {
  const themeMode = usePreferencesStore((s) => s.themeMode)

  return (
    <Sonner
      theme={themeMode as ToasterProps["theme"]}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
