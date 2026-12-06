import { Monitor, Smartphone, Tablet, Trash2 } from "lucide-react"
import type { Session } from "better-auth"
import { cn } from "@/lib/utils"

import { authClient } from "@/lib/auth/auth-client"
import BetterAuthButton from "@/components/other/better-auth-button"

interface SessionCardProps {
  session: Session
  isCurrentSession?: boolean
  onRevoked?: () => Promise<void>
}

const formatDate = (value: Date | string) => {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))
}

const parseUserAgent = (userAgent?: string | null) => {
  if (!userAgent) return { browser: null, os: null, device: "desktop" as const }

  const normalized = userAgent.toLowerCase()

  const browser = normalized.includes("firefox")
    ? "Firefox"
    : normalized.includes("edg")
      ? "Edge"
      : normalized.includes("chrome")
        ? "Chrome"
        : normalized.includes("safari")
          ? "Safari"
          : normalized.includes("opera") || normalized.includes("opr/")
            ? "Opera"
            : null

  const os =
    normalized.includes("iphone") || normalized.includes("ipad")
      ? "iOS"
      : normalized.includes("android")
        ? "Android"
        : normalized.includes("mac os x") || normalized.includes("macintosh")
          ? "macOS"
          : normalized.includes("windows")
            ? "Windows"
            : normalized.includes("linux")
              ? "Linux"
              : null

  const device = normalized.includes("ipad") || normalized.includes("tablet")
    ? "tablet" as const
    : /iphone|android.*mobile|mobile/i.test(userAgent)
      ? "mobile" as const
      : "desktop" as const

  return { browser, os, device }
}

const DeviceIcon = ({ device }: { device: "desktop" | "mobile" | "tablet" }) => {
  switch (device) {
    case "mobile": return <Smartphone className="size-5" />
    case "tablet": return <Tablet className="size-5" />
    default: return <Monitor className="size-5" />
  }
}

const SessionCard = ({
  session,
  isCurrentSession = false,
  onRevoked,
}: SessionCardProps) => {
  const { browser, os, device } = parseUserAgent(session.userAgent)
  const deviceLabel = browser && os ? `${browser} on ${os}` : browser || os || "Unknown device"

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-lg border p-3",
        isCurrentSession ? "border-primary/30 bg-primary/5" : "border-muted-foreground/40"
      )}
    >
      <div className="flex items-center gap-3">
        <div className="relative rounded-md bg-primary/10 text-primary p-2">
          <DeviceIcon device={device} />
        </div>
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium">{deviceLabel}</p>
          </div>
          <p className="text-[11px] text-muted-foreground/60">
            Created {formatDate(session.createdAt)} · Expires {formatDate(session.expiresAt)}
          </p>
        </div>
      </div>

      {!isCurrentSession ? (
        <BetterAuthButton
          variant="destructive"
          size="sm"
          className="w-24 justify-center"
          action={async () => {
            const result = await authClient.revokeSession({
              token: session.token,
            })

            if (!result.error) {
              await onRevoked?.()
            }

            return result
          }}
          successMessage="Session revoked"
        >
          <Trash2 />
          Revoke
        </BetterAuthButton>
      ) : null}
    </div>
  )
}

export default SessionCard
