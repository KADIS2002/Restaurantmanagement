import { NextResponse } from "next/server"
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/adminAuth"

const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzjq1ak1WGq9SQNpAod7tn8M4DSHTu28l7M6kghIq6RKi4oYtv-GJHQGp3qrANLeNCV/exec"

export async function POST(request: Request) {
  const session = request.headers.get("cookie")?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`))?.slice(ADMIN_SESSION_COOKIE.length + 1)
  if (!isValidAdminSession(session)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { id } = await request.json()
    if (id === undefined || id === null || String(id).trim() === "") {
      return NextResponse.json({ error: "A product ID is required" }, { status: 400 })
    }

    const body = new URLSearchParams({
      action: "deleteItem",
      id: String(id),
      itemId: String(id),
    })
    const response = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      body,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      cache: "no-store",
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok || data?.ok === false || data?.error) {
      const unsupportedAction = String(data?.error || "").toLowerCase().includes("unknown action")
      return NextResponse.json(
        {
          error: unsupportedAction
            ? "The connected inventory service does not support item deletion yet. Its Apps Script doPost handler needs a deleteItem action."
            : data?.error || "Could not remove this item.",
        },
        { status: unsupportedAction ? 501 : response.status >= 400 ? response.status : 502 }
      )
    }
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to remove item" },
      { status: 500 }
    )
  }
}
