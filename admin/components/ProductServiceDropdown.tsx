"use client";

import * as React from "react";
import { Check, ChevronRight, Box } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const tree = [
  { label: "ALPHA", sub: ["Alpha Pro", "Alpha Lite", "Alpha Enterprise"] },
  { label: "Hardware", sub: ["Weight Scale", "USB Cable", "Serial Adapter"] },
  { label: "SERVICES", sub: ["Installation", "Annual Maintenance", "Repair"] },
  { label: "Software", sub: ["Inventory Mod", "Billing System"] },
];

export function ProductServiceDropdown({ value, onChange }: { value: string, onChange: (v: string) => void }) {
  const [open, setOpen] = React.useState(false);
  const [activeCat, setActiveCat] = React.useState<string | null>(null);

  return (
    <Popover open={open} onOpenChange={(v) => { setOpen(v); if (!v) setActiveCat(null); }}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-between font-normal h-10">
          <span className={cn(!value && "text-muted-foreground")}>
            {value || "Select Category..."}
          </span>
          <ChevronRight className={cn("ml-2 h-4 w-4 transition-transform", open && "rotate-90")} />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search..." />
          <CommandList className="max-h-[300px]">
            <CommandEmpty>No item found.</CommandEmpty>
            {!activeCat ? (
              <CommandGroup>
                {tree.map((cat) => (
                  <CommandItem
                    key={cat.label}
                    onSelect={() => setActiveCat(cat.label)}
                    className="flex items-center gap-3 py-3 cursor-pointer"
                  >
                    <Box className="w-4 h-4 text-blue-500" />
                    <span className="font-bold">{cat.label}</span>
                    <ChevronRight className="ml-auto h-4 w-4 opacity-50" />
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : (
              <CommandGroup>
                <CommandItem onSelect={() => setActiveCat(null)} className="text-blue-600 font-bold cursor-pointer">
                  ← Back to Categories
                </CommandItem>
                {tree.find(c => c.label === activeCat)?.sub.map((s) => (
                  <CommandItem
                    key={s}
                    onSelect={() => { onChange(`${activeCat} > ${s}`); setOpen(false); }}
                    className="pl-8 py-2 cursor-pointer"
                  >
                    <Check className={cn("mr-2 h-4 w-4", value.includes(s) ? "opacity-100" : "opacity-0")} />
                    {s}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}