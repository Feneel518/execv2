import CustomerDialog from "@/components/dashboard/customers/CustomerDialog";
import { FC } from "react";

interface pageProps {}

const page: FC<pageProps> = ({}) => {
  return (
    <div>
      <CustomerDialog></CustomerDialog>
    </div>
  );
};

export default page;
