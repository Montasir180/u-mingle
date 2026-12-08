import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function getVendorSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return {
      error: "Unauthorized",
      status: 401,
    };
  }

  if (session.user.isBlocked) {
    return {
      error: "Your account is blocked",
      status: 403,
    };
  }

  if (session.user.role !== "vendor") {
    return {
      error: "Vendor access required",
      status: 403,
    };
  }

  return {
    user: session.user,
  };
}