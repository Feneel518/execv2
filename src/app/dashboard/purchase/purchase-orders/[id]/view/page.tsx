import PurchaseOrderPage from "@/components/dashboard/purchase-orders/PurchaseOrderPage";
import { db } from "@/lib/prisma/db";
import { Lora } from "next/font/google";
import { FC } from "react";

interface pageProps {
  params: Promise<{
    id: string;
  }>;
}

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const page: FC<pageProps> = async ({ params }) => {
  const { id } = await params;
  const purchaseOrder = await db.purchaseOrder.findUnique({
    where: {
      id,
    },
    include: {
      items: {
        include: {
          material: true,
        },
      },
      supplier: true,
    },
  });
  return (
    <div
      className={` ${lora.className} flex flex-col items-center justify-center gap-4 print:gap-0 my-20 print:my-0`}>
      <PurchaseOrderPage po={purchaseOrder!}></PurchaseOrderPage>
    </div>
  );
};

export default page;
