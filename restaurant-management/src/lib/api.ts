const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzjq1ak1WGq9SQNpAod7tn8M4DSHTu28l7M6kghIq6RKi4oYtv-GJHQGp3qrANLeNCV/exec"

async function getJSON(path: string) {
  const res = await fetch(`${APPS_SCRIPT_URL}${path}`, { cache: "no-store" })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

// doPost in your Apps Script reads e.parameter, so we must send form-encoded
async function postForm(body: Record<string, string>) {
  const params = new URLSearchParams(body)
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    body: params,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export const api = {
  getItems: () => getJSON("?action=items"),
  getOrders: () => getJSON("?action=orders"),
  placeOrder: (itemId: number | string, qty: number) =>
    postForm({ action: "order", itemId: String(itemId), qty: String(qty) }),
  updateOrder: (orderId: number | string, orderStatus: boolean, paymentStatus: boolean) =>
    postForm({
      action: "updateOrder",
      orderId: String(orderId),
      orderStatus: orderStatus ? "true" : "false",
      paymentStatus: paymentStatus ? "true" : "false",
    }),
  addItem: (name: string, price: number, stock: number, image: string) =>
    postForm({
      action: "addItem",
      name,
      price: String(price),
      stock: String(stock),
      image,
    }),
}
