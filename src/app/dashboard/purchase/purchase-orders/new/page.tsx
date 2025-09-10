import PurchaseOrderForm from "@/components/dashboard/purchase-orders/PurchaseOrderForm";
import { createDraftPOAction } from "@/lib/actions/PurchseOrderActions";

import { db } from "@/lib/prisma/db";
import { redirect } from "next/navigation";
import { FC } from "react";

interface pageProps {}

const page: FC<pageProps> = async ({}) => {
  const draft = await createDraftPOAction({});

  if (!draft.ok) {
    throw new Error(draft.error ?? "Failed to create draft");
  }

  redirect(`/dashboard/purchase/purchase-orders/${draft.id}/edit`);
};

export default page;
