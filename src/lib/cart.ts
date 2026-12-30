
export type CartItem = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  price: number | null;
  pricing_type: string;
  image_url: string | null;
  quantity: number;
};

const CART_KEY = "tiktaak-shop-cart";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const saved = localStorage.getItem(CART_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  if (typeof window === "undefined") return;

  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart-updated"));
}

export function addToCart(
  product: Omit<CartItem, "quantity">,
  quantity = 1
) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      ...product,
      quantity,
    });
  }

  saveCart(cart);
}

export function updateCartQuantity(id: string, quantity: number) {
  const cart = getCart()
    .map((item) =>
      item.id === id ? { ...item, quantity } : item
    )
    .filter((item) => item.quantity > 0);

  saveCart(cart);
}

export function removeFromCart(id: string) {
  saveCart(getCart().filter((item) => item.id !== id));
}

export function clearCart() {
  saveCart([]);
}

export function getCartCount() {
  return getCart().reduce((total, item) => total + item.quantity, 0);
}
