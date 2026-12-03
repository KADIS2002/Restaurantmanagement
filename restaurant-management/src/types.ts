export interface Item {
  id: number | string
  name: string
  price: number
  stock: number
  image: string
  category?: string
  type?: string
}

export interface Order {
  id: number | string
  itemId: number | string
  itemName: string
  qty: number
  total: number
  orderStatus: boolean
  paymentStatus: boolean
}
