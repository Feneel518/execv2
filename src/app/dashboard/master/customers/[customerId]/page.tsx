import CustomerDialog from "@/components/dashboard/customers/CustomerDialog";
import { db } from "@/lib/prisma/db";
import { FC } from "react";

interface pageProps {
  params: Promise<{ customerId: string }>;
}

const page: FC<pageProps> = async ({ params }) => {
  const { customerId } = await params;
  const customer = await db.customer.findUnique({
    where: {
      id: customerId,
    },
    include: {
      billing: true,
      shipping: true,
    },
  });
  return (
    <div>
      {/* @ts-ignore */}
      <CustomerDialog customer={customer}></CustomerDialog>
    </div>
  );
};

export default page;
