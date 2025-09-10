import { Category } from "@/generated/prisma";
import { FC, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Button } from "../../ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../../ui/popover";
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../ui/command";
import { cn } from "@/lib/utils";

interface SupplierSelectorProps {
  suppliers: { id: string; name: string; email: string | null }[];
  value?: string;
  onChange?: (id: string) => void;
}

const SupplierSelector: FC<SupplierSelectorProps> = ({
  suppliers,
  value,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const selected = suppliers.find((s) => s.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          className="w-full justify-between">
          {selected ? selected.name : "Select Suppplier..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
        <Command>
          <CommandInput placeholder="Search supplier..." />
          <CommandList>
            {suppliers.length === 0 && (
              <div className="p-3 text-sm text-muted-foreground">
                No suppliers found
              </div>
            )}
            {suppliers.map((s) => (
              <CommandItem
                key={s.id}
                value={s.name}
                onSelect={() => {
                  onChange?.(s.id);
                  setOpen(false);
                }}>
                <Check
                  className={cn(
                    "mr-2 h-4 w-4",
                    s.id === value ? "opacity-100" : "opacity-0"
                  )}
                />
                {s.name}
                {s.email ? ` — ${s.email}` : ""}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default SupplierSelector;
