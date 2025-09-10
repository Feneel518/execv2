import { FC, ReactNode, useTransition } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../ui/alert-dialog";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { deleteRawMaterialAction } from "../../../lib/actions/RawMaterialActions";

interface RawMaterialDeleteAlertProps {
  id: string;
  children: ReactNode;
}

const RawMaterialDeleteAlert: FC<RawMaterialDeleteAlertProps> = ({
  children,
  id,
}) => {
  const router = useRouter();
  const [pending, start] = useTransition();

  const onDelete = () =>
    start(async () => {
      try {
        const res = await deleteRawMaterialAction(id);
        toast.success(`Deleted product Sucessfully}`);
        router.refresh();
      } catch (e: any) {
        toast.error(e?.message ?? "Failed to delete");
      }
    });
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete product?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently remove the
            product
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onDelete} disabled={pending}>
            {pending ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default RawMaterialDeleteAlert;
