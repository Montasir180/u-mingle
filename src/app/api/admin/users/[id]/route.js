import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { requireApiUser } from "@/lib/require-user";

// TOGGLE A USER'S BLOCKED STATUS
export async function PATCH(request, { params }) {
  try {
    const auth = await requireApiUser(["admin"]);

    if (auth.error) {
      return NextResponse.json(
        { message: auth.error },
        { status: auth.status }
      );
    }

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid user ID." },
        { status: 400 }
      );
    }

    if (auth.user.id === id) {
      return NextResponse.json(
        { message: "You cannot block or unblock your own account." },
        { status: 400 }
      );
    }

    const body = await request.json();

    if (typeof body.isBlocked !== "boolean") {
      return NextResponse.json(
        { message: "Invalid block status." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const target = await db.collection("user").findOne({
      _id: new ObjectId(id),
    });

    if (!target) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    if (target.role === "admin") {
      return NextResponse.json(
        { message: "Administrator accounts cannot be blocked." },
        { status: 403 }
      );
    }

    await db.collection("user").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          isBlocked: body.isBlocked,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      success: true,
      message: body.isBlocked
        ? `${target.name || target.email} has been blocked.`
        : `${target.name || target.email} has been unblocked.`,
      isBlocked: body.isBlocked,
    });

  } catch (error) {
    console.error("Admin user update error:", error);

    return NextResponse.json(
      { message: "Failed to update user." },
      { status: 500 }
    );
  }
}
