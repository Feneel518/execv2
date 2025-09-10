import { Button } from "@/components/ui/button";
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RawMaterial } from "@/generated/prisma";
import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown } from "lucide-react";
import { FC } from "react";
import { Controller, useFormContext } from "react-hook-form";

interface MaterialSelectorProps {
  idx: number;
  material: { id: string; name: string; sku: string; uom: { code: string } }[];
}

const MaterialSelector: FC<MaterialSelectorProps> = ({ idx, material }) => {
  const { control } = useFormContext();
  return (
    <Controller
      control={control}
      name={`items.${idx}.materialId`}
      render={({ field }) => {
        const selected = material.find((c) => c.id === field.value);

        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                role="combobox"
                className="w-full justify-between">
                {selected ? selected.name : "Select raw material..."}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
              <Command>
                <CommandInput placeholder="Search raw material..." />
                <CommandList>
                  {material.map((cat) => (
                    <CommandItem
                      key={cat.id}
                      value={cat.name}
                      onSelect={() => field.onChange(cat.id)}>
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          cat.id === field.value ? "opacity-100" : "opacity-0"
                        )}
                      />
                      {cat.name}
                    </CommandItem>
                  ))}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        );
      }}
    />
  );
};

export default MaterialSelector;
