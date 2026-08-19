im here"use client"

import useSWR from "swr"
import { Badge } from "@/components/ui/badge"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useConnectionStatus() {
  const { data, isLoading } = useSWR<{ configured: boolean }>("/api/cx-status", fetcher, {
    refreshInterval: 15000,
  })

  return {
    configured: Boolean(data?.configured),
    isLoading,
  }
}

export function ConnectionStatus() {
  const { configured, isLoading } = useConnectionStatus()

  if (isLoading) {
    return (
      <Badge variant="outline" className="gap-1.5 border-border text-muted-foreground">
        <span className="size-1.5 rounded-full bg-muted-foreground" />
        Checking
      </Badge>
    )
  }

  if (configured) {
    return (
      <Badge variant="outline" className="gap-1.5 border-accent/30 bg-accent/10 text-accent-foreground">
        <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
        <span className="font-mono text-[11px] uppercase tracking-wide">Connected</span>
      </Badge>
    )
  }

  return (
    <Badge variant="outline" className="gap-1.5 border-border text-muted-foreground">
      <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
      <span className="font-mono text-[11px] uppercase tracking-wide">Not connected</span>
    </Badge>
  )
}
