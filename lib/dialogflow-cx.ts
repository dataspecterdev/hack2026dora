import { GoogleAuth } from "google-auth-library"

export type CxConfig = {
  projectId: string
  location: string
  agentId: string
  languageCode: string
}

export function getCxConfig(): CxConfig | null {
  const projectId = process.env.DIALOGFLOW_PROJECT_ID
  const location = process.env.DIALOGFLOW_LOCATION || "global"
  const agentId = process.env.DIALOGFLOW_AGENT_ID
  const languageCode = process.env.DIALOGFLOW_LANGUAGE_CODE || "en"

  if (!projectId || !agentId || !process.env.GOOGLE_SERVICE_ACCOUNT_KEY) {
    return null
  }

  return { projectId, location, agentId, languageCode }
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
    scopes: ["https://www.googleapis.com/auth/dialogflow"],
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

function buildDetectIntentUrl(config: CxConfig, sessionId: string): string {
  const host = config.location === "global" ? "dialogflow.googleapis.com" : `${config.location}-dialogflow.googleapis.com`

  return `https://${host}/v3/projects/${config.projectId}/locations/${config.location}/agents/${config.agentId}/sessions/${sessionId}:detectIntent`
}

export type DetectIntentResult = {
  replyText: string
  raw: unknown
}

export async function detectIntentText(sessionId: string, text: string): Promise<DetectIntentResult> {
  const config = getCxConfig()
  if (!config) {
    throw new Error("Dialogflow CX is not configured")
  }

  const token = await getAccessToken()
  const url = buildDetectIntentUrl(config, sessionId)

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      queryInput: {
        text: { text },
        languageCode: config.languageCode,
      },
    }),
  })

  if (!res.ok) {
    const errBody = await res.text()
    throw new Error(`Dialogflow CX request failed (${res.status}): ${errBody}`)
  }

  const data = await res.json()

  const replyText = (data?.queryResult?.responseMessages ?? [])
    .map((m: { text?: { text?: string[] } }) => m?.text?.text?.join(" ") ?? "")
    .filter(Boolean)
    .join("\n\n")

  return {
    replyText: replyText || "The agent did not return a text response for that message.",
    raw: data,
  }
}
