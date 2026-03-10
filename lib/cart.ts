export function calculateDiscount(totalItems: number): number {
  if (totalItems >= 20) return 0.15;
  if (totalItems >= 10) return 0.10;
  if (totalItems >= 5) return 0.05;
  return 0;
}

export function calculateCartTotal(
  items: { price: number; quantity: number }[]
): { subtotal: number; discount: number; total: number } {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const discountRate = calculateDiscount(totalItems);
  const discount = Math.round(subtotal * discountRate * 100) / 100;
  const total = Math.round((subtotal - discount) * 100) / 100;
  return { subtotal, discount, total };
}
