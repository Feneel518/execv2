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
import {
  createWarehouse,
  updateWarehouse,
} from "@/lib/actions/warehouseActions";
import { UpsertUomInput, upsertUomSchema } from "@/lib/validators/uomValidator";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface UpsertWarehouseDialogProps {
  trigger: React.ReactNode;
  initial?: {
    id: string;
    name: string;
    code: string;
  };
}

const UpsertWarehouseDialog: React.FC<UpsertWarehouseDialogProps> = ({
  trigger,
  initial,
}) => {
  const [open, setOpen] = React.useState(false);

  const form = useForm({
    resolver: zodResolver(upsertUomSchema),
    defaultValues: {
      id: initial?.id,
      name: initial?.name ?? "",
      code: initial?.code ?? "",
    },
  });
  const { isSubmitting } = form.formState;

  const onSubmit = async (values: UpsertUomInput) => {
    console.log(initial?.id);
    try {
      if (initial?.id) {
        await updateWarehouse(values);
        toast.success("Warehouse updated");
        form.reset();
      } else {
        await createWarehouse(values);
        toast.success("Warehouse created");
        form.reset();
      }
      setOpen(false);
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
            {initial ? "Edit Warehouse" : "New Warehouse"}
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
                    <Input placeholder="e.g. Main Warehouse" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Code</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. MAIN" {...field} />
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

export default UpsertWarehouseDialog;
