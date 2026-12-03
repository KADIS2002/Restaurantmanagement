import { NextResponse } from "next/server"

const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzjq1ak1WGq9SQNpAod7tn8M4DSHTu28l7M6kghIq6RKi4oYtv-GJHQGp3qrANLeNCV/exec"

export async function GET() {
  try {
    const res = await fetch(`${APPS_SCRIPT_URL}?action=orders`, { cache: "no-store" })
    const data = await res.json()
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load orders" },
      { status: 500 }
    )
  }
}