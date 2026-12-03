import { NextResponse } from "next/server"

const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzjq1ak1WGq9SQNpAod7tn8M4DSHTu28l7M6kghIq6RKi4oYtv-GJHQGp3qrANLeNCV/exec"

export async function POST(req: Request) {
  try {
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
    })
    const data = await res.json()
    return NextResponse.json(data)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
