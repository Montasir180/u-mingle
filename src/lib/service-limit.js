// Single source of truth for the vendor service limit, shared by the
// create-service API, the admin approval guard and the dashboard UI.

export const FREE_SERVICE_LIMIT = 3;

export const SERVICE_LIMIT_MESSAGE =
  "You've reached your 3-service limit. Upgrade to Premium to add more services!";

export const SERVICE_LIMIT_CODE = "SERVICE_LIMIT_REACHED";

export const PREMIUM_SUBSCRIPTION_URL = "/vendor-dashboard/subscription";

// Premium is stored on the user record by the Stripe webhook
// (see src/app/api/webhooks/stripe/route.js), incl. grace-period access.
export function isPremiumPlan(user) {
  return (user?.subscriptionPlan || "free").toLowerCase() === "premium";
}

// Services that consume a free vendor's slot: everything in their pipeline
// (pending admin approval or approved). Rejected services don't count, so
// a vendor is never locked out by a service that will never go live—and
// deleting a service frees its slot again.
export function servicesTowardsLimitQuery(vendorId) {
  return {
    vendorId,
    status: { $ne: "rejected" },
  };
}

export async function countServicesTowardsLimit(db, vendorId) {
  return db.collection("services").countDocuments(
    servicesTowardsLimitQuery(vendorId)
  );
}

export function hasReachedServiceLimit(user, serviceCount) {
  return !isPremiumPlan(user) && serviceCount >= FREE_SERVICE_LIMIT;
}
