import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

const dashboardRoutes = {
  customer: "/customer-dashboard",
  vendor: "/vendor-dashboard",
  admin: "/admin-dashboard",
};

export async function requireUser(allowedRoles = []) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const user = session.user;

  if (user.isBlocked) {
    redirect("/login?error=account-blocked");
  }

  if (!allowedRoles.includes(user.role)) {
    redirect(dashboardRoutes[user.role] || "/");
  }

  return user;
}

// JSON-friendly variant for API routes. `requireUser()` throws a redirect,
// which surfaces as HTML/307 to clients that expect a JSON error body.
export async function requireApiUser(allowedRoles = []) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { error: "Unauthorized", status: 401 };
  }

  const user = session.user;

  if (user.isBlocked) {
    return { error: "Your account is blocked", status: 403 };
  }

  if (!allowedRoles.includes(user.role)) {
    return { error: "Forbidden", status: 403 };
  }

  return { user };
}