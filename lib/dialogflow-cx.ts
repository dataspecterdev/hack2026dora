import { GoogleAuth } from "google-auth-library"

export type CxConfig = {
  projectId: string
  location: string
  /** The "app" ID for the agent, as created in CX Agent Studio (Conversational Agents). */
  appId: string
  /** Optional specific deployment to target; if omitted, the app's default runtime is used. */
  deploymentId?: string
}

export function getCxConfig(): CxConfig | null {
  const projectId = process.env.DIALOGFLOW_PROJECT_ID
  const location = process.env.DIALOGFLOW_LOCATION
  const appId = process.env.DIALOGFLOW_AGENT_ID
  const deploymentId = process.env.DIALOGFLOW_DEPLOYMENT_ID || undefined

  if (!projectId || !location || !appId || !process.env.GOOGLE_SERVICE_ACCOUNT_KEY) {
    return null
  }

  return { projectId, location, appId, deploymentId }
}

export function isCxConfigured(): boolean {
  return getCxConfig() !== null
}

let cachedAuth: GoogleAuth | null = null

function getAuthClient(): GoogleAuth {
  if (cachedAuth) return cachedAuth

  const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY
  if (!rawKey) {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_KEY is not set")
  }

  let credentials: Record<string, unknown>
  try {
    credentials = JSON.parse(rawKey)
  } catch {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_KEY is not valid JSON")
  }

  cachedAuth = new GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/cloud-platform"],
  })

  return cachedAuth
}

async function getAccessToken(): Promise<string> {
  const auth = getAuthClient()
  const client = await auth.getClient()
  const tokenResponse = await client.getAccessToken()
  if (!tokenResponse.token) {
    throw new Error("Failed to obtain Google access token")
  }
  return tokenResponse.token
}

const CES_HOST = "ces.googleapis.com"

function buildRunSessionUrl(config: CxConfig, sessionId: string): string {
  const sessionPath = `projects/${config.projectId}/locations/${config.location}/apps/${config.appId}/sessions/${sessionId}`
  return `https://${CES_HOST}/v1/${sessionPath}:runSession`
}

export type DetectIntentResult = {
  replyText: string
  raw: unknown
}

/**
 * Sends a user message to a Gemini agent built in CX Agent Studio
 * (Conversational Agents "apps"), via the runSession API, and returns
 * the agent's text reply.
 */
export async function detectIntentText(sessionId: string, text: string): Promise<DetectIntentResult> {
  const config = getCxConfig()
  if (!config) {
    throw new Error("The CX Agent Studio connection is not configured")
  }

  const token = await getAccessToken()
  const url = buildRunSessionUrl(config, sessionId)

  const sessionPath = `projects/${config.projectId}/locations/${config.location}/apps/${config.appId}/sessions/${sessionId}`
  const runConfig: Record<string, unknown> = { session: sessionPath }
  if (config.deploymentId) {
    runConfig.deployment = `projects/${config.projectId}/locations/${config.location}/apps/${config.appId}/deployments/${config.deploymentId}`
  }

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      config: runConfig,
      inputs: [{ text }],
    }),
  })

  if (!res.ok) {
    const errBody = await res.text()
    throw new Error(`CX Agent Studio request failed (${res.status}): ${errBody}`)
  }

  const data = await res.json()

  const outputs: Array<{ text?: string }> = data?.outputs ?? []
  const replyText = outputs
    .map((output) => output?.text ?? "")
    .filter(Boolean)
    .join("\n\n")

  return {
    replyText: replyText || "The agent did not return a text response for that message.",
    raw: data,
  }
}
