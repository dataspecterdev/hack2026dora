import { cn } from "@/lib/utils"
import { Bot, User } from "lucide-react"

export type ChatMessage = {
  id: string
  role: "user" | "agent" | "error"
  text: string
}

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user"
  const isError = message.role === "error"

  return (
    <div className={cn("flex items-start gap-3", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full border",
          isUser
            ? "border-primary/20 bg-primary text-primary-foreground"
            : "border-border bg-secondary text-secondary-foreground",
        )}
        aria-hidden="true"
      >
        {isUser ? <User className="size-3.5" /> : <Bot className="size-3.5" />}
      </div>

      <div
        className={cn(
          "max-w-[75%] rounded-lg px-4 py-2.5 text-sm leading-relaxed",
          isUser && "bg-primary text-primary-foreground",
          !isUser && !isError && "bg-secondary text-secondary-foreground",
          isError && "border border-destructive/30 bg-destructive/10 text-destructive",
        )}
      >
        <p className="whitespace-pre-wrap text-pretty">{message.text}</p>
      </div>
    </div>
  )
}
