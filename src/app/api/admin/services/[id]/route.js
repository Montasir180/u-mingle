
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { requireApiUser } from "@/lib/require-user";

const FREE_PLAN_SERVICE_LIMIT = 3;

async function requireAdmin() {
  const result = await requireApiUser(["admin"]);

  if (result.error) {
    return NextResponse.json(
      { message: result.error },
      { status: result.status }
    );
  }

  return null;
}

// APPROVE OR REJECT SERVICE
export async function PATCH(request, { params }) {
  try {
    const unauthorized = await requireAdmin();

    if (unauthorized) {
      return unauthorized;
    }

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid service ID." },
        { status: 400 }
      );
    }

    const { status } = await request.json();

    if (!["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { message: "Invalid service status." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const service = await db.collection("services").findOne({
      _id: new ObjectId(id),
    });

    if (!service) {
      return NextResponse.json(
        { message: "Service not found." },
        { status: 404 }
      );
    }

    // The free plan's 3-active-service cap is only checked when a service is
    // created, at which point nothing is approved yet. Re-check it here,
    // otherwise a free vendor could create any number of services and have
    // them all approved.
    if (status === "approved") {
      const vendorId = service.vendorId;

      if (typeof vendorId === "string" && ObjectId.isValid(vendorId)) {
        const vendor = await db.collection("user").findOne({
          _id: new ObjectId(vendorId),
        });

        const subscriptionPlan = (
          vendor?.subscriptionPlan || "free"
        ).toLowerCase();

        if (subscriptionPlan !== "premium") {
          const otherActiveServices = await db
            .collection("services")
            .countDocuments({
              vendorId,
              status: "approved",
              isActive: true,
              _id: { $ne: new ObjectId(id) },
            });

          if (otherActiveServices >= FREE_PLAN_SERVICE_LIMIT) {
            return NextResponse.json(
              {
                message:
                  "Free plan allows a maximum of 3 active approved services. The vendor must upgrade to Premium before this service can be approved.",
              },
              { status: 403 }
            );
          }
        }
      }
    }

    await db.collection("services").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status,
          isActive: status === "approved",
          reviewedAt: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      success: true,
      message:
        status === "approved"
          ? "Service approved successfully."
          : "Service rejected successfully.",
    });

  } catch (error) {
    console.error("Admin service update error:", error);

    return NextResponse.json(
      { message: "Failed to update service." },
      { status: 500 }
    );
  }
}

// DELETE SERVICE
export async function DELETE(request, { params }) {
  try {
    const unauthorized = await requireAdmin();

    if (unauthorized) {
      return unauthorized;
    }

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid service ID." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const result = await db.collection("services").deleteOne({
      _id: new ObjectId(id),
    });

    if (!result.deletedCount) {
      return NextResponse.json(
        { message: "Service not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Service deleted successfully.",
    });

  } catch (error) {
    console.error("Admin service delete error:", error);

    return NextResponse.json(
      { message: "Failed to delete service." },
      { status: 500 }
    );
  }
}
