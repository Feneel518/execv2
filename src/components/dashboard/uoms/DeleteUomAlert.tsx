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
import { deleteUOMS } from "@/lib/actions/UOMActions";
import { FC, ReactNode, useTransition } from "react";
import { toast } from "sonner";

interface DeleteUomAlertProps {
  ids: string[];
  children: ReactNode;
}

const DeleteUomAlert: FC<DeleteUomAlertProps> = ({ children, ids }) => {
  const [pending, start] = useTransition();

  const onDelete = () =>
    start(async () => {
      try {
        const res = await deleteUOMS(ids);
        toast.success(`Deleted ${res.count} uom${res.count > 1 ? "s" : ""}`);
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
            categor{ids.length > 1 ? "ies" : "y"}.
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

export default DeleteUomAlert;
