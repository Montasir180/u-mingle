import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { getVendorSession } from "@/lib/vendor-api";
import { SERVICE_CATEGORIES } from "@/lib/categories";
import {
  SERVICE_LIMIT_MESSAGE,
  SERVICE_LIMIT_CODE,
  PREMIUM_SUBSCRIPTION_URL,
  countServicesTowardsLimit,
  hasReachedServiceLimit,
} from "@/lib/service-limit";

const categories = SERVICE_CATEGORIES;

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

    const services = await db.collection("services")
      .find({ vendorId: result.user.id })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(
      services.map((service) => ({
        ...service,
        _id: service._id.toString(),
      }))
    );

  } catch (error) {
    console.error("Get services error:", error);

    return NextResponse.json(
      { message: "Failed to load services" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const result = await getVendorSession();

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    const body = await request.json();

    const {
      serviceName,
      category,
      description,
      price,
      location,
      image,
    } = body;

    if (
      !serviceName?.trim() ||
      !category ||
      !description?.trim() ||
      !location?.trim() ||
      !image?.trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return NextResponse.json(
        { message: "Please provide valid service information." },
        { status: 400 }
      );
    }

    if (!categories.includes(category)) {
      return NextResponse.json(
        { message: "Invalid service category." },
        { status: 400 }
      );
    }

    if (!/^https?:\/\//i.test(image)) {
      return NextResponse.json(
        { message: "Please provide a valid service image URL." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const user = await db.collection("user").findOne({
      _id: new ObjectId(result.user.id),
    });

    if (!user) {
      return NextResponse.json(
        { message: "Vendor account not found." },
        { status: 404 }
      );
    }

    // Free vendors may have at most 3 services (pending or approved);
    // Premium vendors are unlimited. Enforced here so direct API calls
    // cannot bypass the UI. The admin approval endpoint re-checks the
    // active-approved cap before a service can go live.
    const serviceCount = await countServicesTowardsLimit(
      db,
      result.user.id
    );

    if (hasReachedServiceLimit(user, serviceCount)) {
      return NextResponse.json(
        {
          message: SERVICE_LIMIT_MESSAGE,
          code: SERVICE_LIMIT_CODE,
          upgradeUrl: PREMIUM_SUBSCRIPTION_URL,
        },
        { status: 403 }
      );
    }

    const newService = {
      vendorId: result.user.id,
      vendorName: result.user.name,
      serviceName: serviceName.trim(),
      category,
      description: description.trim(),
      price: Number(price),
      location: location.trim(),
      images: [image.trim()],
      status: "pending",
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const inserted = await db.collection("services")
      .insertOne(newService);

    return NextResponse.json(
      {
        message: "Service submitted for admin approval.",
        serviceId: inserted.insertedId.toString(),
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Create service error:", error);

    return NextResponse.json(
      { message: "Failed to create service." },
      { status: 500 }
    );
  }
}