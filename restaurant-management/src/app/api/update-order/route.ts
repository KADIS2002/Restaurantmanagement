import { NextResponse } from "next/server"
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/adminAuth"

const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzjq1ak1WGq9SQNpAod7tn8M4DSHTu28l7M6kghIq6RKi4oYtv-GJHQGp3qrANLeNCV/exec"

export async function POST(req: Request) {
  try {
    const session = req.headers.get("cookie")?.split(";").map((part) => part.trim())
      .find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`))?.slice(ADMIN_SESSION_COOKIE.length + 1)
    if (!isValidAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { orderId, orderStatus, paymentStatus } = await req.json()
    const body = new URLSearchParams({
      action: "updateOrder",
      orderId: String(orderId),
      orderStatus: orderStatus ? "true" : "false",
      paymentStatus: paymentStatus ? "true" : "false",
    })

    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      body,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      cache: "no-store",
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error || "Failed to update order" },
        { status: res.status || 500 }
      )
    }
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update order" },
      { status: 500 }
    )
  }
}
