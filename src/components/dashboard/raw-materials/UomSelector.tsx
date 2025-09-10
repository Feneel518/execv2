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
import { UnitOfMeasure } from "@/generated/prisma";
import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown } from "lucide-react";
import { FC } from "react";
import { Controller, useFormContext } from "react-hook-form";

interface UomSelectorProps {
  uoms: UnitOfMeasure[];
}

const UomSelector: FC<UomSelectorProps> = ({ uoms }) => {
  const { control } = useFormContext();
  return (
    <Controller
      control={control}
      name="uomId"
      render={({ field }) => {
        const selected = uoms.find((c) => c.id === field.value);

        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                role="combobox"
                className="w-full justify-between">
                {selected ? selected.name : "Select unit of measure..."}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
              <Command>
                <CommandInput placeholder="Search category..." />
                <CommandList>
                  {uoms.map((cat) => (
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

export default UomSelector;
