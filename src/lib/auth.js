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
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
        returned: true,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
        returned: true,
      },
      subscriptionPlan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
        returned: true,
      },
    },
  },

  // Server-side enforcement of admin registration. The client sends an
  // "adminCode" alongside the sign-up payload; it is validated here and
  // never stored, so a direct API call cannot bypass the check.
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          if (user.role !== "admin") {
            return;
          }

          const expectedCode = process.env.ADMIN_REGISTRATION_CODE;
          const providedCode = context?.body?.adminCode;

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

      // `role` must be writable at sign-up (that is how the admin code flow
      // works) but never afterwards: better-auth's /update-user accepts any
      // additional field marked `input: true`, so without this guard any
      // signed-in user could promote themselves to admin.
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