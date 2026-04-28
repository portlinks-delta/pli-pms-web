"use client";

import { PERMISSION_GROUPS } from "@/constants/permissions";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Shield, CheckCircle2, Circle, ChevronRight } from "lucide-react";

type Props = {
  value: string[];
  onChange: (permissions: string[]) => void;
  onSave?: () => void;
  onCancel?: () => void;
};

const Permissions = ({ value = [], onChange, onSave, onCancel }: Props) => {
  const allPermissions = Object.values(PERMISSION_GROUPS).flat();
  const totalCount = allPermissions.length;
  const selectedCount = value.length;
  const coveragePct =
    totalCount > 0 ? Math.round((selectedCount / totalCount) * 100) : 0;

  const togglePermission = (id: string) => {
    onChange(
      value.includes(id) ? value.filter((p) => p !== id) : [...value, id],
    );
  };

  const toggleGroup = (permissions: { id: string; label: string }[]) => {
    const ids = permissions.map((p) => p.id);
    const allSelected = ids.every((id) => value.includes(id));
    onChange(
      allSelected
        ? value.filter((v) => !ids.includes(v))
        : [...new Set([...value, ...ids])],
    );
  };

  const selectAll = () => onChange(allPermissions.map((p) => p.id));
  const clearAll = () => onChange([]);

  return (
    <section className="w-full space-y-5">
      {/* Summary row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-lg border bg-muted/40">
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Access coverage</span>
            <span className="font-semibold text-foreground">
              {coveragePct}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500 ease-out"
              style={{ width: `${coveragePct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1 sm:pl-6 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={selectAll}
            className="h-7 px-3 text-xs text-muted-foreground hover:text-foreground"
          >
            Select all
          </Button>
          <span className="text-border">|</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAll}
            className="h-7 px-3 text-xs text-muted-foreground hover:text-destructive"
          >
            Clear all
          </Button>
        </div>
      </div>

      {/* Permission Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {Object.entries(PERMISSION_GROUPS).map(([groupName, permissions]) => {
          const groupIds = permissions.map((p) => p.id);
          const selectedInGroup = groupIds.filter((id) =>
            value.includes(id),
          ).length;
          const allSelected = selectedInGroup === permissions.length;
          const someSelected = selectedInGroup > 0 && !allSelected;

          return (
            <div
              key={groupName}
              className={cn(
                "rounded-lg border-2 overflow-hidden bg-card shadow-sm transition-all",
                allSelected
                  ? "border-primary"
                  : someSelected
                    ? "border-primary/30"
                    : "border-border",
              )}
            >
              {/* Group Header */}
              <div
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 border-b cursor-pointer select-none transition-colors",
                  allSelected
                    ? "bg-primary/10 border-primary/20"
                    : "bg-muted/40 border-border hover:bg-muted/70",
                )}
                onClick={() => toggleGroup(permissions)}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "flex items-center justify-center w-6 h-6 rounded-md",
                      allSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-background border border-border text-muted-foreground",
                    )}
                  >
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      allSelected ? "text-primary" : "text-foreground",
                    )}
                  >
                    {groupName}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "text-xs font-medium px-1.5 py-0.5 rounded-full",
                      allSelected
                        ? "bg-primary/20 text-primary"
                        : someSelected
                          ? "bg-muted text-muted-foreground"
                          : "bg-muted text-muted-foreground/60",
                    )}
                  >
                    {selectedInGroup}/{permissions.length}
                  </span>
                  {allSelected ? (
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  ) : (
                    <Circle className="w-4 h-4 text-muted-foreground/40" />
                  )}
                </div>
              </div>

              {/* Permission rows */}
              <div className="divide-y divide-border">
                {permissions.map((permission) => {
                  const isChecked = value.includes(permission.id);
                  return (
                    <label
                      key={permission.id}
                      htmlFor={permission.id}
                      className={cn(
                        "flex items-center gap-2.5 px-3 py-2.5 cursor-pointer transition-colors group",
                        isChecked ? "bg-primary/5" : "hover:bg-muted/50",
                      )}
                    >
                      <Checkbox
                        id={permission.id}
                        checked={isChecked}
                        onCheckedChange={() => togglePermission(permission.id)}
                      />
                      <span
                        className={cn(
                          "flex-1 text-sm transition-colors",
                          isChecked
                            ? "text-foreground font-medium"
                            : "text-muted-foreground group-hover:text-foreground",
                        )}
                      >
                        {permission.label}
                      </span>
                      {isChecked && (
                        <ChevronRight className="w-3 h-3 text-primary opacity-50 shrink-0" />
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Action bar */}
      {(onSave || onCancel) && (
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <p className="text-xs text-muted-foreground">
            {selectedCount === 0
              ? "No permissions selected"
              : `${selectedCount} permission${selectedCount !== 1 ? "s" : ""} selected`}
          </p>
          <div className="inline-flex items-center gap-2">
            {onCancel && (
              <Button variant="ghost" size="sm" onClick={onCancel}>
                c
              </Button>
            )}
            {onSave && (
              <Button
                size="sm"
                onClick={onSave}
                disabled={selectedCount === 0}
                className="px-5"
              >
                Save Changes
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default Permissions;
