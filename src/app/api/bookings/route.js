import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { getDatabase } from "@/lib/mongodb";
import { requireApiUser } from "@/lib/require-user";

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

// Create booking
export async function POST(request) {
  try {
    // Only customers can create bookings.
    const auth = await requireApiUser(["customer"]);

    if (auth.error) {
      return NextResponse.json(
        { message: auth.error },
        { status: auth.status }
      );
    }

    const {
      serviceId,
      eventDate,
      eventLocation,
      notes,
    } = await request.json();

    // Validate service ID.
    if (!serviceId || !ObjectId.isValid(serviceId)) {
      return NextResponse.json(
        { message: "Invalid service ID." },
        { status: 400 }
      );
    }

    // Validate required fields.
    if (!eventDate || !eventLocation?.trim()) {
      return NextResponse.json(
        {
          message: "Event date and location are required.",
        },
        { status: 400 }
      );
    }

    const selectedDate = new Date(eventDate);

    if (Number.isNaN(selectedDate.getTime())) {
      return NextResponse.json(
        { message: "Invalid event date." },
        { status: 400 }
      );
    }

    // The date input submits a plain calendar date (parsed as UTC
    // midnight), so compare against the start of today rather than the
    // current time — otherwise selecting today is rejected even though
    // the picker allows it.
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);

    if (selectedDate < startOfToday) {
      return NextResponse.json(
        { message: "Event date cannot be in the past." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    // Find approved and active service.
    const service = await db.collection("services").findOne({
      _id: new ObjectId(serviceId),
      status: "approved",
      isActive: { $ne: false },
    });

    if (!service) {
      return NextResponse.json(
        {
          message: "Service not found or unavailable.",
        },
        { status: 404 }
      );
    }

    // Prevent vendors from booking their own services.
    if (service.vendorId === auth.user.id) {
      return NextResponse.json(
        {
          message: "You cannot book your own service.",
        },
        { status: 403 }
      );
    }

    // Prevent duplicate active bookings for the same
    // service and event date. eventDate is stored as UTC midnight of
    // the picked day, so build the range in UTC regardless of the
    // server's timezone.
    const startOfDay = new Date(selectedDate);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(selectedDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const existingBooking = await db.collection("bookings").findOne({
      customerId: auth.user.id,
      serviceId,
      eventDate: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      status: {
        $in: ["pending", "accepted"],
      },
    });

    if (existingBooking) {
      return NextResponse.json(
        {
          message: "You already have an active booking for this service on that date.",
        },
        { status: 409 }
      );
    }

    // Get vendor's contact information.
    const vendor = await findUserById(
      db,
      service.vendorId
    );

    if (!vendor) {
      return NextResponse.json(
        {
          message: "Vendor information could not be found.",
        },
        { status: 404 }
      );
    }

    // Save booking.
    const booking = {
      serviceId,
      serviceName: service.serviceName,
      category: service.category,
      price: Number(service.price) || 0,

      vendorId: service.vendorId,
      vendorName: vendor.name || service.vendorName || "",
      vendorEmail: vendor.email || "",
      vendorPhone: vendor.phone || "",

      customerId: auth.user.id,
      customerName: auth.user.name || "",
      customerEmail: auth.user.email || "",
      customerPhone: auth.user.phone || "",

      eventDate: selectedDate,
      eventLocation: eventLocation.trim(),
      notes: typeof notes === "string" ? notes.trim() : "",

      status: "pending",

      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("bookings").insertOne(booking);

    return NextResponse.json(
      {
        message: "Booking request submitted successfully.",
        bookingId: result.insertedId.toString(),
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Booking creation error:", error);

    return NextResponse.json(
      {
        message: "Could not create booking. Please try again.",
      },
      { status: 500 }
    );
  }
}

// Cancel a pending booking (customer only, own bookings only).
export async function PATCH(request) {
  try {
    const auth = await requireApiUser(["customer"]);

    if (auth.error) {
      return NextResponse.json(
        { message: auth.error },
        { status: auth.status }
      );
    }

    const { bookingId } = await request.json();

    if (!bookingId || !ObjectId.isValid(bookingId)) {
      return NextResponse.json(
        { message: "Invalid booking ID." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    // Only the booking's owner can see/manage it; anything else is a 404
    // so existence of other customers' bookings is never leaked.
    const booking = await db.collection("bookings").findOne({
      _id: new ObjectId(bookingId),
      customerId: auth.user.id,
    });

    if (!booking) {
      return NextResponse.json(
        { message: "Booking not found." },
        { status: 404 }
      );
    }

    if (booking.status !== "pending") {
      return NextResponse.json(
        {
          message:
            booking.status === "cancelled"
              ? "This booking request has already been cancelled."
              : "Only pending booking requests can be cancelled.",
        },
        { status: 409 }
      );
    }

    // Atomic guard on status: if the vendor acts first, the filter no
    // longer matches and nothing is changed.
    const updated = await db.collection("bookings").updateOne(
      {
        _id: new ObjectId(bookingId),
        customerId: auth.user.id,
        status: "pending",
      },
      {
        $set: {
          status: "cancelled",
          updatedAt: new Date(),
        },
      }
    );

    if (updated.matchedCount === 0) {
      return NextResponse.json(
        {
          message: "This booking has already been processed.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      message: "Booking request cancelled successfully.",
      status: "cancelled",
    });

  } catch (error) {
    console.error("Booking cancellation error:", error);

    return NextResponse.json(
      {
        message: "Could not cancel booking. Please try again.",
      },
      { status: 500 }
    );
  }
}