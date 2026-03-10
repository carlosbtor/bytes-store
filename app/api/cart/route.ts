import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/db";
import { cartItems, products } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { cartItemSchema, updateCartSchema, deleteCartSchema } from "@/lib/validators";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = parseInt(session.user.id);

  const items = await db
    .select({
      id: cartItems.id,
      userId: cartItems.userId,
      productId: cartItems.productId,
      quantity: cartItems.quantity,
      product: {
        id: products.id,
        name: products.name,
        price: products.price,
        stock: products.stock,
        description: products.description,
        imageUrl: products.imageUrl,
      },
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.userId, userId));

  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = parseInt(session.user.id);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = cartItemSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue.path[0] ? String(issue.path[0]) : undefined;
    return NextResponse.json({ error: issue.message, field }, { status: 400 });
  }

  const { productId, quantity } = parsed.data;

  // Check product exists and has sufficient stock
  const [product] = await db.select().from(products).where(eq(products.id, productId));
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  if (product.stock < quantity) {
    return NextResponse.json(
      { error: "Insufficient stock", field: "quantity" },
      { status: 400 }
    );
  }

  // Check if already in cart
  const [existing] = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)));
  if (existing) {
    return NextResponse.json(
      { error: "Product already in cart", field: "productId" },
      { status: 409 }
    );
  }

  // Check cart limit (max 20 distinct products)
  const cartCount = (await db.select().from(cartItems).where(eq(cartItems.userId, userId))).length;
  if (cartCount >= 20) {
    return NextResponse.json(
      { error: "Cart is full (maximum 20 distinct products)" },
      { status: 400 }
    );
  }

  await db.insert(cartItems).values({ userId, productId, quantity });
  return NextResponse.json({ message: "Item added to cart" }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = parseInt(session.user.id);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateCartSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue.path[0] ? String(issue.path[0]) : undefined;
    return NextResponse.json({ error: issue.message, field }, { status: 400 });
  }

  const { cartItemId, quantity } = parsed.data;

  // Get the cart item and verify ownership
  const [item] = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
  if (!item) {
    return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
  }

  // Check stock
  const [product] = await db.select().from(products).where(eq(products.id, item.productId));
  if (!product || product.stock < quantity) {
    return NextResponse.json(
      { error: "Insufficient stock", field: "quantity" },
      { status: 400 }
    );
  }

  await db.update(cartItems).set({ quantity }).where(eq(cartItems.id, cartItemId));
  return NextResponse.json({ message: "Cart updated" });
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = parseInt(session.user.id);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = deleteCartSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ error: issue.message }, { status: 400 });
  }

  const { cartItemId } = parsed.data;

  const [item] = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
  if (!item) {
    return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
  }

  await db.delete(cartItems).where(eq(cartItems.id, cartItemId));
  return NextResponse.json({ message: "Item removed from cart" });
}
