import { NextRequest, NextResponse } from "next/server";
import { addWish, createWishSchema, getWishes } from "@/lib/wishes";

export async function GET() {
  try {
    const wishes = await getWishes();
    return NextResponse.json({ wishes }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to load wishes right now." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Please send valid JSON in your request." },
      { status: 400 }
    );
  }

  const result = createWishSchema.safeParse(body);
  if (!result.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        error: "Please review the highlighted fields and try again.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const wish = await addWish(result.data);
    return NextResponse.json({ wish }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to save your wish right now. Please try again." },
      { status: 500 }
    );
  }
}
