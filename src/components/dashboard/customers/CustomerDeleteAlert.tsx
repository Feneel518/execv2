// src/app/(dashboard)/categories/_components/delete-alert.tsx
"use client";

import { ReactNode, useTransition } from "react";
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
import { toast } from "sonner";
import { deleteProduct } from "@/lib/actions/ProductActions";
import { useRouter } from "next/navigation";
import { deleteCustomer } from "@/lib/actions/CustomerActoins";

export default function CustomerDeleteAlert({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const onDelete = () =>
    start(async () => {
      try {
        const res = await deleteCustomer(id);
        toast.success(`Deleted customer Sucessfully}`);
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
          <AlertDialogTitle>Remove Customer?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently remove the
            customer.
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
}
