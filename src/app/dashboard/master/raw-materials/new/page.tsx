import RawMaterialsDialog from "@/components/dashboard/raw-materials/RawMaterialsDialog";
import { listUoms } from "@/lib/actions/UOMActions";
import { FC } from "react";

interface pageProps {}

const page: FC<pageProps> = async ({}) => {
  const uom = await listUoms();

  return (
    <div>
      <RawMaterialsDialog uoms={uom}></RawMaterialsDialog>
    </div>
  );
};

export default page;
