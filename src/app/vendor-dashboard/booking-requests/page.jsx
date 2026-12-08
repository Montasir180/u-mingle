import { Suspense } from "react";

import PageLoading from "@/app/components/PageLoading";
import { requireUser } from "@/lib/require-user";
import BookingRequestsClient from "./BookingRequestsClient";

export default function BookingRequestsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <BookingRequestsContent />
    </Suspense>
  );
}

async function BookingRequestsContent() {
  const user = await requireUser(["vendor"]);

  return <BookingRequestsClient user={user} />;
}
