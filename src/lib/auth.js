import { timingSafeEqual } from "node:crypto";
import { betterAuth, APIError } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import clientPromise from "./mongodb";

const client = await clientPromise;

const db = client.db(process.env.MONGODB_DB);

// Constant-time comparison so the admin code cannot be guessed byte by byte.
function secureEquals(provided, expected) {
  const providedBuffer = Buffer.from(String(provided));
  const expectedBuffer = Buffer.from(String(expected));

  if (providedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(providedBuffer, expectedBuffer);
}

export const auth = betterAuth({
  appName: "U Mingle",

  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  user: {
    additionalFields: {
      // User phone number
      phone: {
        type: "string",
        required: false,
        input: true,
        returned: true,
      },

      // User role
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
        returned: true,
      },

      // Account blocked status
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
        returned: true,
      },

      // Subscription plan
      subscriptionPlan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
        returned: true,
      },
    },
  },

  // Server-side enforcement of admin registration.
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          if (user.role !== "admin") {
            return;
          }

          const expectedCode =
            process.env.ADMIN_REGISTRATION_CODE;

          const providedCode =
            context?.body?.adminCode;

          if (
            !expectedCode ||
            typeof providedCode !== "string" ||
            !secureEquals(providedCode, expectedCode)
          ) {
            throw new APIError("FORBIDDEN", {
              message: "Invalid admin registration code.",
              code: "INVALID_ADMIN_CODE",
            });
          }
        },
      },

      // Prevent users from changing their account role.
      update: {
        before: async (data) => {
          if (data && data.role !== undefined) {
            throw new APIError("FORBIDDEN", {
              message: "Account role cannot be changed.",
              code: "ROLE_IMMUTABLE",
            });
          }
        },
      },
    },
  },
});