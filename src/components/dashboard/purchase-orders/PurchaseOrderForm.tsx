"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  CreatePOInput,
  createPOInput,
} from "@/lib/validators/PurchaseOrderValidator";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { FC, useMemo, useState, useTransition } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import SupplierSelector from "./SupplierSelector";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Loader2, Plus } from "lucide-react";
import UpsertSupplierDialog from "../Supplier/UpsertSupplierDialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import MaterialSelector from "./MaterialSelector";
import { Input } from "@/components/ui/input";
import { Prisma, PurchaseOrder } from "@/generated/prisma";
import { formatPONumber } from "@/lib/constants/financialYear";
import { updatePOAction } from "@/lib/actions/PurchseOrderActions";
import { toast } from "sonner";
import { fi } from "date-fns/locale";

interface PurchaseOrderFormProps {
  suppliers: { id: string; name: string; email: string | null }[];
  materials: { id: string; name: string; sku: string; uom: { code: string } }[];
  po: Prisma.PurchaseOrderGetPayload<{
    include: {
      items: true;
      supplier: true;
    };
  }>;
}

const PurchaseOrderForm: FC<PurchaseOrderFormProps> = ({
  materials,
  suppliers,
  po,
}) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [createSupplier, setCreateSupplier] = useState(false);
  const [supplierList, setSupplierList] = useState(suppliers);

  const form = useForm({
    resolver: zodResolver(createPOInput),
    defaultValues: {
      id: po.id,
      expectedDate: po.expectedDate ?? undefined,
      orderDate: po.orderDate ?? new Date(),
      supplierId: po.supplierId ?? suppliers[0].id,
      notes: po.notes ?? "",
      discount: po.discount ?? 0,
      transitionTo: po.status === "APPROVED" ? "REVISED" : "APPROVED",
      items:
        po.items.length > 0
          ? po.items.map((it) => {
              return {
                description: it.description ?? "",
                materialId: it.materialId ?? materials[0].id,
                qtyOrdered: Number(it.qtyOrdered) ?? 1,
                unitPrice: Number(it.unitPrice) ?? 0,
                taxPct: it.taxPct ?? 18,
              };
            })
          : [
              {
                description: "",
                materialId: materials[0].id,
                qtyOrdered: 1,
                unitPrice: 0,
                taxPct: 18,
              },
            ],
    },
  });

  const { append, remove, fields } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const items = useWatch({ control: form.control, name: "items" });
  const discount = form.watch("discount");

  // client-side preview totals (server is the authority)
  const totals = useMemo(() => {
    const arr = items ?? [];
    let sub = 0,
      tax = 0;
    for (const it of arr) {
      const qty = Number(it?.qtyOrdered ?? 0);
      const price = Number(it?.unitPrice ?? 0);
      const t = Number(it?.taxPct ?? 0);
      const base = qty * price;
      const lineTax = base * (t / 100);
      sub += base;
      tax += lineTax;
    }

    // --- Discount as percentage ---
    const discountPct = Number(discount ?? 0); // discount % from state / form
    const discountAmt = sub * (discountPct / 100);

    // taxable base after discount
    const taxable = sub - discountAmt;
    // scale tax proportionally (since discount applies before tax)
    const discountRatio = sub > 0 ? taxable / sub : 1;
    const taxAfterDiscount = tax * discountRatio;

    // taxable base after discount

    return {
      sub,
      discountPct,
      tax: taxAfterDiscount,
      discount: discountAmt,
      grand: taxAfterDiscount + taxable,
    };
  }, [items, discount]);

  const onSubmit = (values: CreatePOInput, e?: React.BaseSyntheticEvent) => {
    const native = e?.nativeEvent as SubmitEvent | undefined;
    const intent =
      (native?.submitter as HTMLButtonElement | null)?.value ?? "submit";

    if (intent === "save") {
      startTransition(async () => {
        try {
          await updatePOAction(values);
          toast.success("PO created successfully");
          router.refresh();
          router.push("/dashboard/purchase/purchase-orders");
        } catch {
          toast.error("Something went wrong, creating the purchase order.");
        }
      });
    }
  };
  const { isSubmitting } = form.formState;

  const isSaving = isSubmitting || isPending;

  const displayNo = formatPONumber(po.poNo, po.year);
  return (
    <div>
      <Form {...form}>
        <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-semibold">
                    Edit Purchase Order
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    PO Number: <strong>{displayNo}</strong>
                  </p>
                </div>
                <div className="text-sm text-muted-foreground">
                  Status: <strong>{po.status}</strong>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="col-span-2 flex gap-8 items-end">
                <FormField
                  control={form.control}
                  name="supplierId"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Supplier</FormLabel>
                      <FormControl>
                        <SupplierSelector
                          suppliers={suppliers}
                          value={field.value}
                          onChange={field.onChange}></SupplierSelector>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="">
                  <UpsertSupplierDialog
                    onSuccess={(newSupplier: {
                      id: string;
                      name: string;
                      email: string | null;
                    }) => {
                      setSupplierList((prev) => {
                        // avoid duplicates if API sometimes returns existing
                        if (prev.some((s) => s.id === newSupplier.id))
                          return prev;
                        return [newSupplier, ...prev];
                      });
                      form.setValue("supplierId", newSupplier.id, {
                        shouldDirty: true,
                        shouldTouch: true,
                      });
                      form.clearErrors("supplierId");
                    }}
                    trigger={
                      <Button
                        className=""
                        onClick={() => {
                          setCreateSupplier((prev) => !prev);
                        }}>
                        <Plus></Plus>Create Supplier
                      </Button>
                    }></UpsertSupplierDialog>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="expectedDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Expected Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                " pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}>
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => {
                              const today = new Date();
                              today.setHours(0, 0, 0, 0);
                              return date < today;
                            }}
                            captionLayout="dropdown"
                          />
                        </PopoverContent>
                      </Popover>

                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="discount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Discount</FormLabel>
                      <FormControl>
                        <Input
                          className="h-9"
                          placeholder="e.g. 10"
                          {...field}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value === ""
                                ? ""
                                : Number(e.target.value)
                            )
                          }
                          value={
                            field.value === 0 ? 0 : (field.value as number | "")
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        className="h-9"
                        placeholder="e.g. Notes for the Purchase Order"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Items</CardTitle>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  append({
                    materialId: materials[0]?.id ?? "",
                    description: "",
                    qtyOrdered: 1,
                    unitPrice: 0,
                    taxPct: 18,
                  })
                }>
                + Add line
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-12 gap-3 text-sm font-medium text-muted-foreground">
                <div className="col-span-4">Material</div>
                <div className="col-span-2">Qty</div>
                <div className="col-span-2">Unit Price</div>
                <div className="col-span-2">Tax %</div>
                <div className="col-span-1 text-right">Line Total</div>
                <div className="col-span-1 text-right">Action</div>
              </div>
              <Separator />
              {fields.map((f, idx) => {
                const item = form.watch(`items.${idx}`);
                const base =
                  Number(item?.qtyOrdered || 0) * Number(item?.unitPrice || 0);
                const lineTotal =
                  base + base * (Number(item?.taxPct || 0) / 100);
                return (
                  <div
                    key={f.id}
                    className="grid grid-cols-12 gap-3 items-center">
                    <FormField
                      control={form.control}
                      name={`items.${idx}.materialId`}
                      render={({ field }) => (
                        <FormItem className="col-span-4 space-y-2">
                          <FormControl>
                            <MaterialSelector
                              idx={idx}
                              material={materials}></MaterialSelector>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`items.${idx}.qtyOrdered`}
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormControl>
                            <Input
                              className=""
                              placeholder="e.g. Quantity"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`items.${idx}.unitPrice`}
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormControl>
                            <Input
                              className=""
                              placeholder="e.g. Unit Price"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`items.${idx}.taxPct`}
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormControl>
                            <Input
                              className=""
                              placeholder="e.g. Tax Rate"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="col-span-1 text-right  ">
                      <div className="font-medium">
                        {isFinite(lineTotal) ? lineTotal.toFixed(2) : "0.00"}
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={() => remove(idx)}
                        className="mt-1 w-16 flex">
                        Remove
                      </Button>
                    </div>
                  </div>
                );
              })}

              <Separator />
              <div className="flex justify-end">
                <div className="w-full max-w-xs space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Sub Total</span>
                    <span>₹{totals.sub.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Discount</span>
                    <span>{totals.discount}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Net Total</span>
                    <span>₹{(totals.sub - totals.discount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax Total</span>
                    <span>₹{totals.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Grand Total</span>
                    <span>₹{totals.grand.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button type="submit" value={"save"} disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {"Creating…"}
                    </>
                  ) : (
                    "Create PO"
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

export default PurchaseOrderForm;
