import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { like } from "drizzle-orm";
import { productSchema } from "@/lib/validators";

export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams.get("search");

  const result = search
    ? await db.select().from(products).where(like(products.name, `%${search}%`))
    : await db.select().from(products);

  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue.path[0] ? String(issue.path[0]) : undefined;
    return NextResponse.json({ error: issue.message, field }, { status: 400 });
  }

  const [product] = await db.insert(products).values(parsed.data).returning();
  return NextResponse.json(product, { status: 201 });
}
