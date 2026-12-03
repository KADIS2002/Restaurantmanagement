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

    const { name, price, stock, image, category } = await req.json()
    if (!["Hot Ones", "Cold Ones", "Bitables"].includes(category)) {
      return NextResponse.json({ error: "Choose a valid category" }, { status: 400 })
    }
    const body = new URLSearchParams({
      action: "addItem",
      name,
      price: String(price),
      stock: String(stock),
      image,
      category,
      type: category,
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
