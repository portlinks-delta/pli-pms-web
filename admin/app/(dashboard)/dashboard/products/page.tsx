'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus, Save, Trash2, Loader2, ChevronRight,
  Menu, Link as LinkIcon, Layers, AlertCircle
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// ─── Types based on your Model ───────────────────────────────────────────────

interface INavItem {
  title: string;
  url: string;
  children?: INavItem[];
}

// ─── API Integration ─────────────────────────────────────────────────────────

const api = {
  fetchNavbar: async (): Promise<{ items: INavItem[] }> => {
    const res = await fetch("/api/navbar");
    if (!res.ok) throw new Error('Failed to fetch navbar');
    return res.json();
  },
  updateNavbar: async (items: INavItem[]): Promise<any> => {
    const res = await fetch("/api/navbar", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-signature': 'YOUR_VALIDATION_LOGIC_HERE' // Ensure this matches your verifySignature logic
      },
      body: JSON.stringify({ items }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update');
    }
    return res.json();
  },
};

// ─── Recursive Item Component ────────────────────────────────────────────────

function NavItemEditor({
  item,
  onUpdate,
  onDelete,
  level = 0
}: {
  item: INavItem;
  onUpdate: (updated: INavItem) => void;
  onDelete: () => void;
  level?: number;
}) {
  const addChild = () => {
    const children = item.children || [];
    onUpdate({ ...item, children: [...children, { title: '', url: '', children: [] }] });
  };

  const updateChild = (index: number, updatedChild: INavItem) => {
    const children = [...(item.children || [])];
    children[index] = updatedChild;
    onUpdate({ ...item, children });
  };

  const removeChild = (index: number) => {
    const children = (item.children || []).filter((_, i) => i !== index);
    onUpdate({ ...item, children });
  };

  return (
    <div className={`space-y-3 p-4 rounded-xl border bg-white shadow-sm mb-4 ${level > 0 ? 'ml-6 border-l-4 border-l-blue-200' : ''}`}>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px] space-y-1">
          <Label className="text-[10px] uppercase font-bold text-slate-400">Label</Label>
          <Input
            value={item.title}
            onChange={(e) => onUpdate({ ...item, title: e.target.value })}
            placeholder="e.g. Services"
            className="h-9"
          />
        </div>
        <div className="flex-1 min-w-[200px] space-y-1">
          <Label className="text-[10px] uppercase font-bold text-slate-400">URL / Path</Label>
          <div className="relative">
            <LinkIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
            <Input
              value={item.url}
              onChange={(e) => onUpdate({ ...item, url: e.target.value })}
              placeholder="/services"
              className="h-9 pl-8 font-mono text-xs"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={addChild} className="h-9">
            <Plus className="h-3.5 w-3.5 mr-1" /> Sub
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={onDelete} className="h-9 text-red-500 hover:text-red-600 hover:bg-red-50">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Render Nested Children */}
      {item.children && item.children.length > 0 && (
        <div className="mt-4 space-y-2">
          {item.children.map((child, idx) => (
            <NavItemEditor
              key={idx}
              item={child}
              level={level + 1}
              onUpdate={(updated) => updateChild(idx, updated)}
              onDelete={() => removeChild(idx)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Products() {
  const queryClient = useQueryClient();
  const [items, setItems] = useState<INavItem[]>([]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['navbar-data'],
    queryFn: api.fetchNavbar,
  });

  useEffect(() => {
    if (data?.items) setItems(data.items);
  }, [data]);

  const mutation = useMutation({
    mutationFn: api.updateNavbar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['navbar-data'] });
      alert("Navbar Configuration Saved!");
    },
  });

  const addItem = () => setItems([...items, { title: '', url: '', children: [] }]);

  const updateItem = (index: number, updated: INavItem) => {
    const newItems = [...items];
    newItems[index] = updated;
    setItems(newItems);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  if (isLoading) return (
    <div className="flex h-64 flex-col items-center justify-center gap-4">
      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      <p className="text-slate-500 animate-pulse">Syncing with database...</p>
    </div>
  );

  return (
    <div className="container mx-auto py-10 px-4 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

      {/* Header Section */}
      <div className="flex items-center justify-between border-b pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200">
            <Menu className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">Navigation Master</h1>
            <p className="text-sm text-slate-500 font-medium">Manage your site's recursive menu structure</p>
          </div>
        </div>
        <Button
          onClick={() => mutation.mutate(items)}
          disabled={mutation.isPending}
          className="bg-blue-600 hover:bg-blue-700 shadow-md px-6"
        >
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
          Publish Changes
        </Button>
      </div>

      {/* Editor Area */}
      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed">
            <Layers className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">Your navbar is currently empty.</p>
            <Button variant="outline" className="mt-4" onClick={addItem}>
              <Plus className="h-4 w-4 mr-2" /> Create First Item
            </Button>
          </div>
        ) : (
          items.map((item, idx) => (
            <NavItemEditor
              key={idx}
              item={item}
              onUpdate={(updated) => updateItem(idx, updated)}
              onDelete={() => removeItem(idx)}
            />
          ))
        )}

        {items.length > 0 && (
          <Button variant="outline" className="w-full py-6 border-dashed border-2 hover:bg-blue-50 hover:border-blue-300 transition-all" onClick={addItem}>
            <Plus className="h-4 w-4 mr-2 text-blue-500" /> Add Main Category
          </Button>
        )}
      </div>

      {/* Visual Preview Badge */}
      <div className="p-4 bg-slate-900 rounded-2xl text-white shadow-xl">
        <div className="flex items-center gap-2 mb-4">
          <Badge className="bg-blue-500">Live Preview Data</Badge>
        </div>
        <pre className="text-[10px] font-mono opacity-70 overflow-auto max-h-40">
          {JSON.stringify({ items }, null, 2)}
        </pre>
      </div>
    </div>
  );
}