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


export default function ProductDeleteAlert({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  const router = useRouter()
  const [pending, start] = useTransition();

  const onDelete = () =>
    start(async () => {
      try {
        const res = await deleteProduct(id);
        toast.success(
          `Deleted product Sucessfully}`
        );
        router.refresh()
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
            Delete product?
          </AlertDialogTitle>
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
}
