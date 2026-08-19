import { detectIntentText, isCxConfigured } from "@/lib/dialogflow-cx"

export async function POST(req: Request) {
  if (!isCxConfigured()) {
    return Response.json(
      {
        error:
          "The CX agent connection is not configured yet. Add your Project ID, Location, Agent ID, and service account key to connect it.",
      },
      { status: 412 },
    )
  }

  let body: { message?: string; sessionId?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 })
  }

  const message = body.message?.trim()
  const sessionId = body.sessionId?.trim()

  if (!message) {
    return Response.json({ error: "A message is required" }, { status: 400 })
  }
  if (!sessionId) {
    return Response.json({ error: "A sessionId is required" }, { status: 400 })
  }
  if (message.length > 4000) {
    return Response.json({ error: "Message is too long" }, { status: 400 })
  }

  try {
    const result = await detectIntentText(sessionId, message)
    return Response.json({ reply: result.replyText })
  } catch (err) {
    console.error("[v0] Dialogflow CX error:", err)
    return Response.json(
      { error: "The agent could not be reached. Check your credentials and agent details, then try again." },
      { status: 502 },
    )
  }
}
