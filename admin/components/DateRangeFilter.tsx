"use client";

import { useState, useEffect } from "react";
import { format, startOfDay, endOfDay, subDays, isSameDay } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverAnchor,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DateRangeFilterProps {
  value: { from?: string; to?: string };
  onChange: (range: { from?: string; to?: string }) => void;
  className?: string;
}

export function DateRangeFilter({ value, onChange, className }: DateRangeFilterProps) {
  const [customOpen, setCustomOpen] = useState(false);
  const [tempRange, setTempRange] = useState<{ from?: Date; to?: Date }>(() => ({
    from: value.from ? new Date(value.from) : undefined,
    to: value.to ? new Date(value.to) : undefined,
  }));
  const [activePreset, setActivePreset] = useState<string>("all");

  const formatDateForStorage = (date: Date) => format(date, "yyyy-MM-dd");

  const getStoredRange = () => ({
    from: value.from ? new Date(value.from) : undefined,
    to: value.to ? new Date(value.to) : undefined,
  });

  const matchesPreset = (preset: string): boolean => {
    const { from, to } = getStoredRange();
    const now = new Date();
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);

    switch (preset) {
      case "all":
        return !from && !to;
      case "today":
        return !!from && !!to && isSameDay(from, now) && isSameDay(to, now);
      case "7days": {
        const sevenDaysAgo = startOfDay(subDays(now, 7));
        return !!from && !!to && isSameDay(from, sevenDaysAgo) && isSameDay(to, now);
      }
      case "30days": {
        const thirtyDaysAgo = startOfDay(subDays(now, 30));
        return !!from && !!to && isSameDay(from, thirtyDaysAgo) && isSameDay(to, now);
      }
      default:
        return false;
    }
  };

  const updateActivePresetFromValue = () => {
    if (matchesPreset("all")) setActivePreset("all");
    else if (matchesPreset("today")) setActivePreset("today");
    else if (matchesPreset("7days")) setActivePreset("7days");
    else if (matchesPreset("30days")) setActivePreset("30days");
    else setActivePreset("custom");
  };

  useEffect(() => {
    updateActivePresetFromValue();
    setTempRange({
      from: value.from ? new Date(value.from) : undefined,
      to: value.to ? new Date(value.to) : undefined,
    });
  }, [value.from, value.to]);

  const setRange = (from: Date, to?: Date) => {
    const end = to || from;
    onChange({
      from: formatDateForStorage(from),
      to: formatDateForStorage(end),
    });
  };

  const handlePreset = (preset: string) => {
    if (preset === "custom") {
      setCustomOpen(true);
      setActivePreset("custom");
      return;
    }

    const now = new Date();
    switch (preset) {
      case "all":
        onChange({});
        break;
      case "today":
        setRange(now, now);
        break;
      case "7days": {
        const from = subDays(now, 7);
        setRange(from, now);
        break;
      }
      case "30days": {
        const from = subDays(now, 30);
        setRange(from, now);
        break;
      }
    }
    setActivePreset(preset);
  };

  const applyCustomRange = () => {
    if (tempRange.from) {
      onChange({
        from: formatDateForStorage(tempRange.from),
        to: tempRange.to ? formatDateForStorage(tempRange.to) : formatDateForStorage(tempRange.from),
      });
      setActivePreset("custom");
    }
    setCustomOpen(false);
  };

  const clearCustom = () => {
    setTempRange({ from: undefined, to: undefined });
    setCustomOpen(false);
    onChange({});
  };

  const hasFilter = !!value.from || !!value.to;

  const getDisplayText = () => {
    if (!hasFilter) return "All dates";
    if (value.from && value.to) {
      if (value.from === value.to) return format(new Date(value.from), "dd MMM yyyy");
      return `${format(new Date(value.from), "dd MMM yyyy")} – ${format(new Date(value.to), "dd MMM yyyy")}`;
    }
    if (value.from) return format(new Date(value.from), "dd MMM yyyy");
    return "All dates";
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Popover open={customOpen} onOpenChange={setCustomOpen}>
        <PopoverAnchor asChild>
          <div className="relative">
            <Select value={activePreset} onValueChange={handlePreset}>
              <SelectTrigger className={cn("w-[240px] justify-start text-left font-normal", !hasFilter && "text-muted-foreground")}>
                <div className="flex items-center w-full">
                  <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                  <SelectValue placeholder="Date filter">
                    {activePreset === "all" ? "All dates" :
                     activePreset === "today" ? "Today" :
                     activePreset === "7days" ? "Last 7 days" :
                     activePreset === "30days" ? "Last 30 days" :
                     activePreset === "custom" ? getDisplayText() : "Date filter"}
                  </SelectValue>
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All dates</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="7days">Last 7 days</SelectItem>
                <SelectItem value="30days">Last 30 days</SelectItem>
                <SelectItem value="custom">Custom range</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </PopoverAnchor>
        <PopoverContent 
          className="w-auto p-0" 
          align="start"
          onFocusOutside={(e) => e.preventDefault()}
        >
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={tempRange.from}
            selected={tempRange as any}
            onSelect={setTempRange as any}
            numberOfMonths={2}
          />
          <div className="flex items-center justify-between p-3 border-t">
            <Button variant="ghost" size="sm" onClick={clearCustom}>
              Clear
            </Button>
            <Button size="sm" onClick={applyCustomRange}>
              Apply
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}