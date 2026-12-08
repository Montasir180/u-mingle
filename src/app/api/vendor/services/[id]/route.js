import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { getVendorSession } from "@/lib/vendor-api";

const categories = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
];

export async function PATCH(request, { params }) {
  try {
    const result = await getVendorSession();

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid service ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const allowedFields = [
      "serviceName",
      "category",
      "description",
      "price",
      "location",
    ];

    const update = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        update[field] = body[field];
      }
    }

    if (
      update.price !== undefined &&
      (!Number.isFinite(Number(update.price)) ||
        Number(update.price) <= 0)
    ) {
      return NextResponse.json(
        { message: "Invalid price." },
        { status: 400 }
      );
    }

    if (update.price !== undefined) {
      update.price = Number(update.price);
    }

    if (
      update.category !== undefined &&
      !categories.includes(update.category)
    ) {
      return NextResponse.json(
        { message: "Invalid service category." },
        { status: 400 }
      );
    }

    for (const field of [
      "serviceName",
      "description",
      "location",
    ]) {
      if (update[field] !== undefined) {
        if (
          typeof update[field] !== "string" ||
          !update[field].trim()
        ) {
          return NextResponse.json(
            { message: `Invalid ${field}.` },
            { status: 400 }
          );
        }

        update[field] = update[field].trim();
      }
    }

    const db = await getDatabase();

    const service = await db.collection("services").findOne({
      _id: new ObjectId(id),
      vendorId: result.user.id,
    });

    if (!service) {
      return NextResponse.json(
        { message: "Service not found." },
        { status: 404 }
      );
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json(
        { message: "No valid changes provided." },
        { status: 400 }
      );
    }

    update.updatedAt = new Date();

    // Editing an approved service sends it for review again.
    update.status = "pending";
    update.isActive = false;

    await db.collection("services").updateOne(
      {
        _id: new ObjectId(id),
        vendorId: result.user.id,
      },
      { $set: update }
    );

    return NextResponse.json({
      message: "Service updated and submitted for approval.",
    });

  } catch (error) {
    console.error("Update service error:", error);

    return NextResponse.json(
      { message: "Failed to update service." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const result = await getVendorSession();

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid service ID" },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const deleted = await db.collection("services").deleteOne({
      _id: new ObjectId(id),
      vendorId: result.user.id,
    });

    if (!deleted.deletedCount) {
      return NextResponse.json(
        { message: "Service not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Service deleted successfully.",
    });

  } catch (error) {
    console.error("Delete service error:", error);

    return NextResponse.json(
      { message: "Failed to delete service." },
      { status: 500 }
    );
  }
}