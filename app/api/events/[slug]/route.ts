import { NextRequest, NextResponse } from "next/server";

import { Event } from "@/database";
import connectToDatabase from "@/lib/mongodb";

type RouteParams = {
  params: Promise<{ slug: string }>;
};

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * GET /api/events/[slug]
 * Fetches a single event document by its unique URL slug.
 */
export async function GET(
  _req: NextRequest,
  { params }: RouteParams,
): Promise<NextResponse> {
  try {
    const { slug } = await params;

    // Validate presence of the slug parameter
    if (!slug || typeof slug !== "string" || slug.trim().length === 0) {
      return NextResponse.json(
        { message: "Invalid or missing event slug." },
        { status: 400 },
      );
    }

    const sanitizedSlug = slug.trim().toLowerCase();

    // Ensure slug matches the lowercase alphanumeric + hyphen format
    if (!SLUG_REGEX.test(sanitizedSlug)) {
      return NextResponse.json(
        {
          message:
            "Invalid slug format. Slugs may only contain lowercase letters, numbers, and hyphens.",
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    // Query by unique indexed slug and return a plain object for serialization
    const event = await Event.findOne({ slug: sanitizedSlug }).lean();

    if (!event) {
      return NextResponse.json(
        { message: `Event with slug "${sanitizedSlug}" not found.` },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Event fetched successfully", event },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error("Failed to fetch event by slug:", error);

    return NextResponse.json(
      {
        message: "Failed to fetch event",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
