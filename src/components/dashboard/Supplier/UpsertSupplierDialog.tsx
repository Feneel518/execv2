// src/app/(dashboard)/categories/_components/upsert-dialog.tsx
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import * as React from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Supplier } from "@/generated/prisma";
import { upsertSupplier } from "@/lib/actions/SupplierActions";
import {
  UpsertSupplierInput,
  upsertSupplierSchema,
} from "@/lib/validators/SupplierValidator";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { email } from "zod";

interface UpsertSupplierDialogProps {
  trigger: React.ReactNode;
  initial?: Supplier;
  onSuccess?: (supplier: {
    id: string;
    name: string;
    email: string | null;
  }) => void;
}

const UpsertSupplierDialog: React.FC<UpsertSupplierDialogProps> = ({
  trigger,
  initial,
  onSuccess,
}) => {
  const [open, setOpen] = React.useState(false);

  const form = useForm({
    resolver: zodResolver(upsertSupplierSchema),
    defaultValues: {
      id: initial?.id ?? crypto.randomUUID(),
      name: initial?.name ?? "",
      address: initial?.address ?? "",
      email: initial?.email ?? "",
      gstin: initial?.gstin ?? "",
      pan: initial?.pan ?? "",
      phone: initial?.phone ?? "",
    },
  });
  const { isSubmitting } = form.formState;

  // Prevent closing while submitting
  const onSubmit = async (values: UpsertSupplierInput) => {
    try {
      const response = await upsertSupplier(values);

      if (response) {
        const supp = {
          id: response.id,
          name: response.name,
          email: response.email,
        };

        onSuccess?.(supp);
        toast.success(!initial ? "Supplier Created" : "Supplier Updated");

        form.reset();

        setOpen(false);
      }
    } catch (e: any) {
      toast.error(e?.message ?? "Something went wrong");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {initial ? "Edit Supplier" : "New Supplier"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Ambika Steel" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email ID</FormLabel>
                  <FormControl>
                    <Input placeholder="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="gstin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GST Number</FormLabel>
                  <FormControl>
                    <Input placeholder="" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="pan"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>PAN Number (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input placeholder="" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : initial ? (
                  "Save changes"
                ) : (
                  "Create"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default UpsertSupplierDialog;
