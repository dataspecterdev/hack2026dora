import { isCxConfigured } from "@/lib/dialogflow-cx"

export async function GET() {
  return Response.json({ configured: isCxConfigured() })
}
