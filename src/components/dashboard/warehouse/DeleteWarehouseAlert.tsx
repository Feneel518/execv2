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
} from "@/components/ui/alert-dialog";
import { deleteWarehouses } from "@/lib/actions/warehouseActions";
import { FC, ReactNode, useTransition } from "react";
import { toast } from "sonner";

interface DeleteWarehouseAlertProps {
  ids: string[];
  children: ReactNode;
}

const DeleteWarehouseAlert: FC<DeleteWarehouseAlertProps> = ({
  ids,
  children,
}) => {
  const [pending, start] = useTransition();

  const onDelete = () =>
    start(async () => {
      try {
        const res = await deleteWarehouses(ids);
        toast.success(
          `Deleted ${res.count} warhouse${res.count > 1 ? "s" : ""}`
        );
      } catch (e: any) {
        toast.error(e?.message ?? "Failed to delete");
      }
    });

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete {ids.length} item{ids.length > 1 ? "s" : ""}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently remove the
            warehouse{ids.length > 1 ? "s" : ""}.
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

export default DeleteWarehouseAlert;
