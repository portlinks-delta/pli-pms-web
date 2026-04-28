"use client"

import React, { useEffect, useState } from "react"
import { DEFAULT_NAVIGATION } from "@/constants/navigation"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { Save, RefreshCw } from "lucide-react"

export default function LabelConfigPage() {
  const [overrides, setOverrides] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetchOverrides()
  }, [])

  const fetchOverrides = async () => {
    setIsLoading(true)
    try {
      const res = await fetch("/api/label-config")
      if (res.ok) {
        const data = await res.json()
        setOverrides(data.overrides || [])
      }
    } catch (err) {
      toast.error("Failed to fetch settings")
    } finally {
      setIsLoading(false)
    }
  }

  const handleOverrideChange = (itemId: string, subItemHref: string | null, field: string, value: any) => {
    setOverrides((prev) => {
      const existingIndex = prev.findIndex(
        (o) => o.itemId === itemId && o.subItemHref === subItemHref
      )

      if (existingIndex > -1) {
        const newOverrides = [...prev]
        newOverrides[existingIndex] = { ...newOverrides[existingIndex], [field]: value }
        return newOverrides
      } else {
        return [...prev, { itemId, subItemHref, [field]: value }]
      }
    })
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await fetch("/api/label-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ overrides }),
      })
      if (res.ok) {
        toast.success("Settings saved successfully")
        // Prompt sidebar to update
        window.dispatchEvent(new Event("sidebar-update"))
      } else {
        toast.error("Failed to save settings")
      }
    } catch (err) {
      toast.error("An error occurred")
    } finally {
      setIsSaving(false)
    }
  }

  const getOverride = (itemId: string, subItemHref: string | null) => {
    return overrides.find((o) => o.itemId === itemId && o.subItemHref === subItemHref)
  }

  return (
    <div className="container mx-auto py-10 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Label Configuration</h1>
          <p className="text-muted-foreground">
            Customize sidebar labels and visibility for your account only.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={fetchOverrides} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
          <Button onClick={handleSave} disabled={isSaving || isLoading}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <div>
        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Navigation Item</TableHead>
                <TableHead>Default Name</TableHead>
                <TableHead>Custom Name</TableHead>
                <TableHead className="w-[100px] text-center">Hidden</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DEFAULT_NAVIGATION.map((item) => (
                <React.Fragment key={item.id}>
                  <TableRow className="bg-muted/30 font-medium">
                    <TableCell className="flex items-center gap-2 py-3">
                      {item.icon && <item.icon className="h-4 w-4 text-primary" />}
                      <span className="capitalize">{item.id.replace(/-/g, " ")}</span>
                    </TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>
                      <Input
                        placeholder={item.name}
                        value={getOverride(item.id, null)?.customName || ""}
                        onChange={(e) =>
                          handleOverrideChange(item.id, null, "customName", e.target.value)
                        }
                        className="h-8 max-w-[200px]"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={getOverride(item.id, null)?.hidden || false}
                        onCheckedChange={(checked) =>
                          handleOverrideChange(item.id, null, "hidden", checked)
                        }
                      />
                    </TableCell>
                  </TableRow>
                  {item.items?.map((sub) => (
                    <TableRow key={`${item.id}-${sub.href}`} className="hover:bg-muted/10">
                      <TableCell className="pl-10 text-muted-foreground text-xs font-mono">
                        {sub.href}
                      </TableCell>
                      <TableCell className="pl-10 text-sm">{sub.name}</TableCell>
                      <TableCell>
                        <Input
                          placeholder={sub.name}
                          value={getOverride(item.id, sub.href)?.customName || ""}
                          onChange={(e) =>
                            handleOverrideChange(item.id, sub.href, "customName", e.target.value)
                          }
                          className="h-8 max-w-[200px]"
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch
                          checked={getOverride(item.id, sub.href)?.hidden || false}
                          onCheckedChange={(checked) =>
                            handleOverrideChange(item.id, sub.href, "hidden", checked)
                          }
                          className="scale-90"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
