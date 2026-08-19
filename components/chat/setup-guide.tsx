import { Terminal } from "lucide-react"

const ENV_VARS = [
  {
    name: "DIALOGFLOW_PROJECT_ID",
    description: "The Google Cloud project ID that hosts your agent.",
  },
  {
    name: "DIALOGFLOW_LOCATION",
    description: 'The agent region, e.g. "global", "us-central1", or "us-east1".',
  },
  {
    name: "DIALOGFLOW_AGENT_ID",
    description: "The Agent ID shown on your agent's page in Agent Studio / Conversational Agents.",
  },
  {
    name: "GOOGLE_SERVICE_ACCOUNT_KEY",
    description: 'The full JSON key for a service account with the "Dialogflow API Client" role, pasted as one line.',
  },
]

export function SetupGuide() {
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border px-5 py-4">
        <Terminal className="size-4 text-primary" aria-hidden="true" />
        <h2 className="font-mono text-sm font-medium text-foreground">Connect your agent</h2>
      </div>

      <div className="px-5 py-4">
        <ol className="flex flex-col gap-4 text-sm text-muted-foreground">
          <li className="flex gap-3">
            <span className="font-mono text-xs text-muted-foreground/70">01</span>
            <span>
              Open your agent in{" "}
              <span className="font-medium text-foreground">Conversational Agents (Agent Studio)</span> and copy its{" "}
              <span className="font-mono text-foreground">Project ID</span>,{" "}
              <span className="font-mono text-foreground">Location</span>, and{" "}
              <span className="font-mono text-foreground">Agent ID</span> from the agent settings page.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-xs text-muted-foreground/70">02</span>
            <span>
              In Google Cloud Console, create a service account with the{" "}
              <span className="font-medium text-foreground">Dialogflow API Client</span> role and download a JSON
              key.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-xs text-muted-foreground/70">03</span>
            <span>Add the environment variables below in your project settings, then refresh this page.</span>
          </li>
        </ol>

        <div className="mt-5 flex flex-col divide-y divide-border rounded-md border border-border">
          {ENV_VARS.map((v) => (
            <div key={v.name} className="flex flex-col gap-1 px-4 py-3">
              <code className="font-mono text-xs font-medium text-primary">{v.name}</code>
              <p className="text-xs leading-relaxed text-muted-foreground">{v.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
