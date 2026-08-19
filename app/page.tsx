import { ChatPanel } from "@/components/chat/chat-panel"
import { ConnectionStatus } from "@/components/chat/connection-status"
import { SetupGuide } from "@/components/chat/setup-guide"

export default function Page() {
  return (
    <main className="flex min-h-screen justify-center px-4 py-10 md:py-14">
      <div className="flex w-full max-w-2xl flex-col gap-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Agent Console</p>
            <h1 className="mt-1 text-2xl font-semibold text-foreground text-balance">Your Gemini CX agent</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground text-pretty">
              Chat with the agent you built in Agent Studio, wired up through Dialogflow CX.
            </p>
          </div>
          <div className="pt-1">
            <ConnectionStatus />
          </div>
        </header>

        <SetupGuide />

        <ChatPanel />
      </div>
    </main>
  )
}
