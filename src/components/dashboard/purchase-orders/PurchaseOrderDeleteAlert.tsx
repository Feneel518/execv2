"use client";

import { useRouter } from "next/navigation";
// import { deleteCategories } from "../actions";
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
import { FC, ReactNode, useTransition } from "react";
import { toast } from "sonner";
import { deletePurchaseOrder } from "@/lib/actions/PurchseOrderActions";

interface PurchaseOrderDeleteAlertProps {
  id: string;
  children: ReactNode;
}

const PurchaseOrderDeleteAlert: FC<PurchaseOrderDeleteAlertProps> = ({
  children,
  id,
}) => {
  const router = useRouter();
  const [pending, start] = useTransition();

  const onDelete = () =>
    start(async () => {
      try {
        const res = await deletePurchaseOrder(id);
        toast.success(`Deleted Purchase Order Sucessfully}`);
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
            Purchase Order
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

export default PurchaseOrderDeleteAlert;
