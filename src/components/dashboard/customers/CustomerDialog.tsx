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
import { Prisma } from "@/generated/prisma";
import { upsertCustomer } from "@/lib/actions/CustomerActoins";
import {
  upsertCustomerSchema,
  UpsertCustomerValues,
} from "@/lib/validators/CustomerValidator";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { FC, useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface CustomerDialogProps {
  customer?: Prisma.CustomerGetPayload<{
    include: {
      billing: true;
      shipping?: true;
    };
  }>;
}

const CustomerDialog: FC<CustomerDialogProps> = ({ customer }) => {
  const router = useRouter();
  const [loading, startTransition] = useTransition();
  const [isSame, setIsSame] = useState(true);
  const form = useForm({
    resolver: zodResolver(upsertCustomerSchema),
    defaultValues: {
      id: customer?.id ?? undefined,
      displayName: customer?.displayName ?? "",
      contactName: customer?.contactName ?? "",
      email: customer?.email ?? "",
      gstNumber: customer?.gstNumber ?? "",
      phone: customer?.phone ?? "",
      isActive: customer?.isActive ?? true,
      notes: customer?.notes ?? "",
      panNumber: customer?.panNumber ?? "",
      billing: customer?.billing
        ? {
            city: customer.billing.city ?? "",
            country: customer.billing.country ?? "",
            line1: customer.billing.line1 ?? "",
            line2: customer.billing.line2 ?? "",
            pincode: customer.billing.pincode ?? "",
            state: customer.billing.state ?? "",
          }
        : undefined,
      shipping: customer?.shipping
        ? {
            city: customer.shipping.city ?? "",
            country: customer.shipping.country ?? "",
            line1: customer.shipping.line1 ?? "",
            line2: customer.shipping.line2 ?? "",
            pincode: customer.shipping.pincode ?? "",
            state: customer.shipping.state ?? "",
          }
        : undefined,
    },
  });

  function normalizePincode(pin?: string) {
    const cleaned = (pin ?? "").replace(/\s+/g, "");
    return cleaned;
  }

  function isAddressEmpty(a?: UpsertCustomerValues["billing"]) {
    if (!a) return true;
    const fields = [a.line1, a.city, a.state, a.pincode];
    return fields.every((v) => !v || v.trim() === "");
  }

  function normalizeAddress(a?: UpsertCustomerValues["billing"]) {
    if (!a) return undefined;
    const out = {
      ...a,
      line1: (a.line1 ?? "").trim(),
      line2: (a.line2 ?? "").trim(),
      city: (a.city ?? "").trim(),
      state: (a.state ?? "").trim(),
      pincode: normalizePincode(a.pincode),
      country: (a.country && a.country.trim()) || "India",
    };
    return isAddressEmpty(out) ? undefined : out;
  }

  const onSubmit = (values: UpsertCustomerValues) => {
    const billing = normalizeAddress(values.billing);
    const shipping = isSame ? billing : normalizeAddress(values.shipping);

    const payload: UpsertCustomerValues = {
      ...values,
      id: values.id || undefined,
      billing,
      shipping,
    };

    startTransition(async () => {
      const res = await upsertCustomer(payload);
      if (res) {
        toast.success(customer ? "Customer updated" : "Customer created");
        router.push(`/dashboard/customers`);
      } else {
        toast.error((res as any)?.error ?? "Failed to create customer");
      }
    });
  };
  const { isSubmitting } = form.formState;
  const isSaving = isSubmitting || loading;

  useEffect(() => {
    if (isSame) {
      const b = form.getValues("billing");
      // @ts-ignore
      form.setValue("shipping", normalizeAddress(b)); // copy
    } else {
      // optional: clear it so user fills fresh
      form.setValue("shipping", undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSame]);

  const addr = (prefix: "billing" | "shipping", label: string) => (
    <div className="grid  md:grid-cols-2 gap-4 pt-2 md:col-span-2 col-span-1 ">
      <h3 className="md:col-span-2 ">Company {prefix} Address</h3>
      <FormField
        control={form.control}
        name={`${prefix}.line1`}
        render={({ field }) => (
          <FormItem className="">
            <FormLabel>Address Line 1</FormLabel>
            <FormControl>
              <Input placeholder="Eg. Address Line 1" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${prefix}.line2`}
        render={({ field }) => (
          <FormItem className="">
            <FormLabel>Address Line 2</FormLabel>
            <FormControl>
              <Input placeholder="Eg. Address Line 2" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${prefix}.city`}
        render={({ field }) => (
          <FormItem className="">
            <FormLabel>City</FormLabel>
            <FormControl>
              <Input placeholder="Eg. City" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${prefix}.state`}
        render={({ field }) => (
          <FormItem className="">
            <FormLabel>State</FormLabel>
            <FormControl>
              <Input placeholder="Eg. State" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${prefix}.country`}
        render={({ field }) => (
          <FormItem className="">
            <FormLabel>Country</FormLabel>
            <FormControl>
              <Input placeholder="Eg. Country" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${prefix}.pincode`}
        render={({ field }) => (
          <FormItem className="">
            <FormLabel>Pincode</FormLabel>
            <FormControl>
              <Input placeholder="Eg. Pincode" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
  return (
    <div className="">
      <Form {...form}>
        <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="displayName"
                render={({ field }) => (
                  <FormItem className="">
                    <FormLabel>Company Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Eg. Maruti Logistics Pvt Ltd"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="contactName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Eg. Mr. Shah" {...field} />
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
                    <FormLabel>Email Id</FormLabel>
                    <FormControl>
                      <Input placeholder="Eg. john@example.com" {...field} />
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
                      <Input placeholder="Eg. +91 1234567890" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="col-span-2">
                <Separator></Separator>
              </div>

              <div className="grid  md:grid-cols-2 gap-4 pt-2 md:col-span-2 col-span-1 ">
                <h3 className="md:col-span-3 col-span-2">Company Details</h3>

                <FormField
                  control={form.control}
                  name="panNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pan Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Eg. ABCD1234E" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gstNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>GST Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Eg. 12ABCE1234F1Z5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Eg. Notes" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {/* address */}
              <Separator />
              {addr("billing", "Billing Address")}
              <div className="flex items-center gap-4">
                <div className="text-xs text-muted-foreground">
                  Shipping address same as billing
                </div>
                <Switch checked={isSame} onCheckedChange={setIsSame} />
              </div>
              {!isSame && (
                <>
                  <Separator />
                  {addr("shipping", "Shipping Address")}
                </>
              )}

              <div className="flex items-center justify-between rounded-md border p-3 col-span-2">
                <div>
                  <div className="font-medium">Active</div>
                  <div className="text-xs text-muted-foreground">
                    Hide/show from listings
                  </div>
                </div>
                <Switch
                  checked={form.watch("isActive")}
                  onCheckedChange={(v) => form.setValue("isActive", v)}
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {customer ? "Saving…" : "Creating…"}
                    </>
                  ) : customer ? (
                    "Save changes"
                  ) : (
                    "Create Customer"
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

export default CustomerDialog;
