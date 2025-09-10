import PurchaseOrderForm from "@/components/dashboard/purchase-orders/PurchaseOrderForm";
import { db } from "@/lib/prisma/db";
import { FC } from "react";

interface pageProps {
  params: Promise<{
    id: string;
  }>;
}

const page: FC<pageProps> = async ({ params }) => {
  const { id } = await params;
  const suppliers = await db.supplier.findMany({
    where: {},
    orderBy: {
      name: "asc",
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });
  const materials = await db.rawMaterial.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      sku: true,
      uom: { select: { code: true } },
    },
  });

  const po = await db.purchaseOrder.findUnique({
    where: {
      id,
    },
    include: {
      items: true,
      supplier: true,
    },
  });
  return (
    <div>
      <PurchaseOrderForm
        suppliers={suppliers}
        materials={materials}
        po={po!}></PurchaseOrderForm>
    </div>
  );
};

export default page;
