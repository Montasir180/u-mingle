import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { getVendorSession } from "@/lib/vendor-api";

export async function GET() {
  try {
    const result = await getVendorSession();

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    const db = await getDatabase();

    const bookings = await db.collection("bookings")
      .find({ vendorId: result.user.id })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(
      bookings.map((booking) => ({
        ...booking,
        _id: booking._id.toString(),
      }))
    );

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Could not load bookings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const result = await getVendorSession();

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    const { bookingId, status } = await request.json();

    if (!ObjectId.isValid(bookingId)) {
      return NextResponse.json(
        { message: "Invalid booking ID." },
        { status: 400 }
      );
    }

    if (!["accepted", "rejected"].includes(status)) {
      return NextResponse.json(
        { message: "Invalid booking status." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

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

    if (!updated.modifiedCount) {
      return NextResponse.json(
        { message: "Booking not found or already processed." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: `Booking ${status} successfully.`,
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Booking update failed." },
      { status: 500 }
    );
  }
}