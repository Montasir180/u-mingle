import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { getDatabase } from "@/lib/mongodb";
import { getVendorSession } from "@/lib/vendor-api";

// Find a Better Auth user by ID.
async function findUserById(db, userId) {
  const userCollection = db.collection("user");

  const conditions = [
    { id: userId },
    { _id: userId },
  ];

  if (ObjectId.isValid(userId)) {
    conditions.push({
      _id: new ObjectId(userId),
    });
  }

  return userCollection.findOne({
    $or: conditions,
  });
}

// Get vendor bookings.
export async function GET() {
  try {
    // Verify vendor session.
    const result = await getVendorSession();

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    const db = await getDatabase();

    // Only retrieve bookings belonging to this vendor.
    const bookings = await db.collection("bookings")
      .find({
        vendorId: result.user.id,
      })
      .sort({
        createdAt: -1,
      })
      .toArray();

    // Add contact information for older bookings too.
    const enrichedBookings = await Promise.all(
      bookings.map(async (booking) => {
        let customerPhone = booking.customerPhone || "";
        let customerName = booking.customerName || "";
        let customerEmail = booking.customerEmail || "";

        if (
          !customerPhone ||
          !customerName ||
          !customerEmail
        ) {
          const customer = await findUserById(
            db,
            booking.customerId
          );

          customerPhone ||= customer?.phone || "";
          customerName ||= customer?.name || "";
          customerEmail ||= customer?.email || "";
        }

        return {
          ...booking,
          _id: booking._id.toString(),

          customerName,
          customerEmail,
          customerPhone,
        };
      })
    );

    return NextResponse.json(enrichedBookings);

  } catch (error) {
    console.error("Vendor bookings error:", error);

    return NextResponse.json(
      {
        message: "Could not load booking requests.",
      },
      { status: 500 }
    );
  }
}

// Accept or reject booking.
export async function PATCH(request) {
  try {
    // Verify vendor session.
    const result = await getVendorSession();

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    const { bookingId, status } = await request.json();

    // Validate booking ID.
    if (!bookingId || !ObjectId.isValid(bookingId)) {
      return NextResponse.json(
        { message: "Invalid booking ID." },
        { status: 400 }
      );
    }

    // Only accept or reject.
    if (!["accepted", "rejected"].includes(status)) {
      return NextResponse.json(
        { message: "Invalid booking status." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    // Cancelled (or otherwise processed) bookings can never be accepted
    // or rejected. The pending-only filter below enforces this atomically
    // too; this check only exists to explain why to the vendor.
    const existing = await db.collection("bookings").findOne({
      _id: new ObjectId(bookingId),
      vendorId: result.user.id,
    });

    if (existing && existing.status !== "pending") {
      return NextResponse.json(
        {
          message:
            existing.status === "cancelled"
              ? "This booking was cancelled by the customer."
              : "This booking has already been processed.",
        },
        { status: 409 }
      );
    }

    // Verify ownership and pending status.
    const updated = await db.collection("bookings").updateOne(
      {
        _id: new ObjectId(bookingId),
        vendorId: result.user.id,
        status: "pending",
      },
      {
        $set: {
          status,
          updatedAt: new Date(),
        },
      }
    );

    if (updated.matchedCount === 0) {
      return NextResponse.json(
        {
          message: "Booking not found or you are not authorized to update it.",
        },
        { status: 404 }
      );
    }

    if (updated.modifiedCount === 0) {
      return NextResponse.json(
        {
          message: "This booking has already been processed.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      message: `Booking ${status} successfully.`,
      status,
    });

  } catch (error) {
    console.error("Booking status update error:", error);

    return NextResponse.json(
      {
        message: "Could not update booking status.",
      },
      { status: 500 }
    );
  }
}