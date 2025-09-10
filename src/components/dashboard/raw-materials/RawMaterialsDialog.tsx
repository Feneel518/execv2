"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { RawMaterial, UnitOfMeasure } from "@/generated/prisma";
import { buildPrefixFromName } from "@/lib/constants/SKU";
import {
  UpsertRawMaterialInput,
  upsertRawMaterialSchema,
} from "@/lib/validators/RawMaterialValidator";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { FC, useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import UomSelector from "./UomSelector";
import { Loader2 } from "lucide-react";
import { upsertRawMaterial } from "@/lib/actions/RawMaterialActions";
import { toast } from "sonner";

interface RawMaterialsDialogProps {
  uoms: UnitOfMeasure[];
  raw?: RawMaterial;
}

const RawMaterialsDialog: FC<RawMaterialsDialogProps> = ({ uoms, raw }) => {
  const router = useRouter();
  const [loading, startTransition] = useTransition();

  const form = useForm({
    resolver: zodResolver(upsertRawMaterialSchema),
    defaultValues: {
      defaultCost: raw ? raw.defaultCost : "",
      gstRate: raw ? raw.gstRate : 18,
      hsnCode: raw ? raw.hsnCode! : "",
      id: raw ? raw.id : crypto.randomUUID(),
      isActive: raw ? raw.isActive : true,
      isBatchTracked: raw?.isBatchTracked ?? false,
      isSerialTracked: raw?.isSerialTracked ?? false,
      minStock: raw?.minStock ?? 100,
      name: raw?.name ?? "",
      sku: raw?.sku ?? "",
      uomId: raw?.uomId ?? "",
    },
  });

  const { isSubmitting } = form.formState;
  const isSaving = isSubmitting || loading;
  const onSubmit = (values: UpsertRawMaterialInput) => {
    startTransition(async () => {
      const res = await upsertRawMaterial(values);

      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success("Raw Material Added Successfully");
      router.refresh();
      router.push(`/dashboard/master/raw-materials`);
    });
  };

  const nameWatch = form.watch("name");

  useEffect(() => {
    const suggestedPrefix = buildPrefixFromName(nameWatch || "", {
      maxParts: Infinity,
    });
    form.setValue("sku", suggestedPrefix);
  }, [nameWatch]);

  const SKU = form.watch("sku");
  return (
    <div className="">
      <Form {...form}>
        <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
          <Card>
            <CardHeader>
              <CardTitle>
                {raw ? "Edit Raw Material" : "New Raw Material"}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. 45W 37V 750Ma Hr Driver"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="sku"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SKU (auto)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. 45W 37V 750Ma Hr Driver"
                        disabled
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="uomId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Units Of Measure</FormLabel>
                    <FormControl>
                      <UomSelector uoms={uoms}></UomSelector>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="hsnCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>HSN Code</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 94052090" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="gstRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>GST Rate</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. 18"
                        type="number"
                        {...form.register("gstRate", { valueAsNumber: true })}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="defaultCost"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Default Cost</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. 540.00"
                        {...form.register("defaultCost", {
                          valueAsNumber: true,
                        })}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="minStock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Minimum Stock</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. 100"
                        type="number"
                        {...form.register("minStock", { valueAsNumber: true })}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex items-center justify-between rounded-md border p-3 col-span-2">
                <div>
                  <div className="font-medium">Active</div>
                  <div className="text-xs text-muted-foreground">
                    Hide/show from listings
                  </div>
                </div>
                <Switch
                  checked={form.watch("isActive") as boolean}
                  onCheckedChange={(v) => form.setValue("isActive", v)}
                />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3 col-span-2">
                <div>
                  <div className="font-medium">Serial tracked</div>
                  <div className="text-xs text-muted-foreground">
                    Track it serially?
                  </div>
                </div>
                <Switch
                  checked={form.watch("isSerialTracked") as boolean}
                  onCheckedChange={(v) => form.setValue("isSerialTracked", v)}
                />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3 col-span-2">
                <div>
                  <div className="font-medium">Batch Track</div>
                  <div className="text-xs text-muted-foreground">
                    Track it with Batches?
                  </div>
                </div>
                <Switch
                  checked={form.watch("isBatchTracked") as boolean}
                  onCheckedChange={(v) => form.setValue("isBatchTracked", v)}
                />
              </div>

              <div className="flex gap-3 col-span-2">
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {raw ? "Saving…" : "Adding..."}
                    </>
                  ) : raw ? (
                    "Save changes"
                  ) : (
                    "Add Raw Material"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => history.back()}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>
    </div>
  );
};

export default RawMaterialsDialog;
