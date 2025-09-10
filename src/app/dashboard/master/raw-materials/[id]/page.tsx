import RawMaterialsDialog from "@/components/dashboard/raw-materials/RawMaterialsDialog";
import { getRawMaterialBasedOnId } from "@/lib/actions/RawMaterialActions";
import { listUoms } from "@/lib/actions/UOMActions";
import { redirect } from "next/navigation";
import { FC } from "react";
import { toast } from "sonner";

interface pageProps {
  params: Promise<{
    id: string;
  }>;
}

const page: FC<pageProps> = async ({ params }) => {
  const { id } = await params;
  const uoms = await listUoms();
  const raw = await getRawMaterialBasedOnId(id);

  if (!raw.ok) {
    toast.error("Raw Material not found.");
    return redirect("/dashboard/master/raw-materials");
  }
  return (
    <div>
      <RawMaterialsDialog uoms={uoms} raw={raw.response!}></RawMaterialsDialog>
    </div>
  );
};

export default page;
