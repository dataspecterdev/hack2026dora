"use client"

import { useEffect, useRef, useState } from "react"
import { Send, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageBubble, type ChatMessage } from "./message-bubble"
import { useConnectionStatus } from "./connection-status"

function createId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function ChatPanel() {
  const { configured } = useConnectionStatus()
  const [sessionId] = useState(() => createId())
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [isSending, setIsSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages])

  async function sendMessage() {
    const text = input.trim()
    if (!text || isSending || !configured) return

    const userMessage: ChatMessage = { id: createId(), role: "user", text }
    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsSending(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, sessionId }),
      })
      const data = await res.json()

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { id: createId(), role: "error", text: data.error ?? "Something went wrong." },
        ])
        return
      }

      setMessages((prev) => [...prev, { id: createId(), role: "agent", text: data.reply }])
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: createId(), role: "error", text: "Network error — could not reach the agent." },
      ])
    } finally {
      setIsSending(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    const isComposing = e.nativeEvent.isComposing || e.keyCode === 229
    if (e.key === "Enter" && !e.shiftKey && !isComposing) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex h-[60vh] min-h-[420px] max-h-[640px] flex-col overflow-hidden rounded-lg border border-border bg-card">
      <ScrollArea className="flex-1">
        <div ref={scrollRef} className="flex flex-col gap-5 px-5 py-6">
          {messages.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-16 text-center">
              <p className="text-sm text-muted-foreground">
                {configured
                  ? "Send a message to start the conversation with your agent."
                  : "Connect your agent above, then send a message here."}
              </p>
            </div>
          )}

          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {isSending && (
            <div className="flex items-center gap-3">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-secondary">
                <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
              </div>
              <div className="rounded-lg bg-secondary px-4 py-2.5 text-sm text-muted-foreground">Thinking…</div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="flex items-end gap-2 border-t border-border p-3">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={configured ? "Message your agent…" : "Connect your agent to start chatting"}
          disabled={!configured}
          rows={1}
          className="max-h-32 min-h-10 flex-1 resize-none bg-transparent"
          aria-label="Message"
        />
        <Button
          onClick={sendMessage}
          disabled={!configured || isSending || !input.trim()}
          size="icon"
          aria-label="Send message"
        >
          <Send className="size-4" />
        </Button>
      </div>
    </div>
  )
}
