import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { requireApiUser } from "@/lib/require-user";

// CUSTOMER CREATES A BOOKING
export async function POST(request) {
  try {
    const auth = await requireApiUser(["customer"]);

    if (auth.error) {
      return NextResponse.json(
        { message: auth.error },
        { status: auth.status }
      );
    }

    const body = await request.json();

    const { serviceId, eventDate, eventLocation, notes } = body;

    if (!ObjectId.isValid(serviceId)) {
      return NextResponse.json(
        { message: "Invalid service ID." },
        { status: 400 }
      );
    }

    const parsedDate = new Date(eventDate);

    if (!eventDate || Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { message: "Please provide a valid event date." },
        { status: 400 }
      );
    }

    if (!eventLocation?.trim()) {
      return NextResponse.json(
        { message: "Please provide an event location." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const service = await db.collection("services").findOne({
      _id: new ObjectId(serviceId),
      status: "approved",
      isActive: true,
    });

    if (!service) {
      return NextResponse.json(
        { message: "This service is no longer available." },
        { status: 404 }
      );
    }

    if (service.vendorId === auth.user.id) {
      return NextResponse.json(
        { message: "You cannot book your own service." },
        { status: 403 }
      );
    }

    const booking = {
      serviceId: serviceId.toString(),
      serviceName: service.serviceName,
      category: service.category || null,
      price: Number(service.price) || 0,
      vendorId: service.vendorId,
      vendorName: service.vendorName || null,
      customerId: auth.user.id,
      customerName: auth.user.name,
      customerEmail: auth.user.email,
      eventDate: parsedDate,
      eventLocation: eventLocation.trim(),
      notes: typeof notes === "string" ? notes.trim().slice(0, 1000) : "",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const inserted = await db.collection("bookings").insertOne(booking);

    return NextResponse.json(
      {
        message: "Booking request sent. The vendor will review it shortly.",
        bookingId: inserted.insertedId.toString(),
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Create booking error:", error);

    return NextResponse.json(
      { message: "Failed to create booking." },
      { status: 500 }
    );
  }
}
