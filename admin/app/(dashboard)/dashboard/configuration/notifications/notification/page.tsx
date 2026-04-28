"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Bell,
  BellOff,
  MessageCircle,
  Mail,
  Plus,
  Trash2,
  ChevronRight,
  Users,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Contact {
  name: string;
  phoneNumber: string;
  email: string;
}

interface NotificationConfig {
  _id: string;
  triggerKey: string;
  triggerName: string;
  enableWhatsapp: boolean;
  enableEmail: boolean;
  contacts: Contact[];
  isActive: boolean;
  lastTriggeredAt?: string;
}

// ─── Icons per trigger ────────────────────────────────────────────────────────

const TRIGGER_META: Record<string, { icon: React.ReactNode; color: string; description: string }> =
{
  project_cost: {
    icon: <span className="text-lg">💰</span>,
    color: "bg-amber-50 border-amber-200 text-amber-700",
    description: "Fires when project spend crosses budget threshold",
  },
  lead_followup: {
    icon: <span className="text-lg">🎯</span>,
    color: "bg-blue-50 border-blue-200 text-blue-700",
    description: "Fires when a lead has not been contacted in N days",
  },
  deadline_reminder: {
    icon: <span className="text-lg">⏰</span>,
    color: "bg-red-50 border-red-200 text-red-700",
    description: "Fires when a task, project or milestone is approaching its due date",
  },
  external_service: {
    icon: <span className="text-lg">🔧</span>,
    color: "bg-purple-50 border-purple-200 text-purple-700",
    description: "Fires when an external subscription or service is about to expire",
  },
  quotation_followup: {
    icon: <span className="text-lg">📋</span>,
    color: "bg-green-50 border-green-200 text-green-700",
    description: "Fires when a sent quotation has not received a response",
  },
};

// ─── Empty contact ────────────────────────────────────────────────────────────

const emptyContact = (): Contact => ({ name: "", phoneNumber: "", email: "" });

// ─── Page ─────────────────────────────────────────────────────────────────────

const Page = () => {
  const [configs, setConfigs] = useState<NotificationConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Modal state
  const [selectedConfig, setSelectedConfig] = useState<NotificationConfig | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Editable state inside modal
  const [editWhatsapp, setEditWhatsapp] = useState(false);
  const [editEmail, setEditEmail] = useState(false);
  const [editContacts, setEditContacts] = useState<Contact[]>([]);
  const [newContact, setNewContact] = useState<Contact>(emptyContact());
  const [addingContact, setAddingContact] = useState(false);

  // ─── Fetch ─────────────────────────────────────────────────────────────────

  const fetchConfigs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/notifications/whatsapp");
      const data = await res.json();
      setConfigs(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load notification configurations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfigs();
  }, [fetchConfigs]);

  // ─── Open modal ────────────────────────────────────────────────────────────

  const openModal = (config: NotificationConfig) => {
    setSelectedConfig(config);
    setEditWhatsapp(config.enableWhatsapp);
    setEditEmail(config.enableEmail);
    setEditContacts(config.contacts.map((c) => ({ ...c })));
    setNewContact(emptyContact());
    setAddingContact(false);
    setModalOpen(true);
  };

  // ─── Add contact to local list ─────────────────────────────────────────────

  const handleAddContact = () => {
    if (!newContact.name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (!newContact.phoneNumber.trim() && !newContact.email.trim()) {
      toast.error("Provide at least a phone number or email");
      return;
    }
    setEditContacts((prev) => [...prev, { ...newContact }]);
    setNewContact(emptyContact());
    setAddingContact(false);
  };

  const handleRemoveContact = (idx: number) => {
    setEditContacts((prev) => prev.filter((_, i) => i !== idx));
  };

  // ─── Save ──────────────────────────────────────────────────────────────────

  const handleSave = async () => {
    if (!selectedConfig) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/notifications/whatsapp/${selectedConfig._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enableWhatsapp: editWhatsapp,
          enableEmail: editEmail,
          contacts: editContacts,
        }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success("Notification settings updated");
        setModalOpen(false);
        fetchConfigs();
      } else {
        toast.error(result.message || "Failed to save");
      }
    } catch {
      toast.error("Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  // ─── Toggle active from table ──────────────────────────────────────────────

  const handleToggleActive = async (config: NotificationConfig) => {
    try {
      const res = await fetch(`/api/notifications/whatsapp/${config._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !config.isActive }),
      });
      const result = await res.json();
      if (result.success) {
        setConfigs((prev) =>
          prev.map((c) => (c._id === config._id ? { ...c, isActive: !config.isActive } : c))
        );
        toast.success(`${config.triggerName} ${!config.isActive ? "enabled" : "disabled"}`);
      }
    } catch {
      toast.error("Failed to update status");
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  const activeCount = configs.filter((c) => c.isActive).length;

  return (
    <div className="container mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notification Settings</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Click any row to configure channels and contacts for that trigger.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full border">
          <Bell className="w-3.5 h-3.5" />
          <span>{activeCount} of {configs.length} active</span>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              <TableHead className="w-8"></TableHead>
              <TableHead>Trigger</TableHead>
              <TableHead>Channels</TableHead>
              <TableHead>Contacts</TableHead>
              <TableHead>Last Triggered</TableHead>
              <TableHead className="text-center">Active</TableHead>
              <TableHead className="w-8"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-16 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : (
              configs.map((config) => {
                const meta = TRIGGER_META[config.triggerKey];
                const channelCount =
                  (config.enableWhatsapp ? 1 : 0) + (config.enableEmail ? 1 : 0);

                return (
                  <TableRow
                    key={config._id}
                    className="cursor-pointer hover:bg-muted/40 transition-colors group"
                    onClick={() => openModal(config)}
                  >
                    {/* Icon */}
                    <TableCell className="pr-0">
                      <div className="text-lg leading-none">{meta?.icon}</div>
                    </TableCell>

                    {/* Trigger name + description */}
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium text-sm">{config.triggerName}</span>
                        <span className="text-xs text-muted-foreground line-clamp-1">
                          {meta?.description}
                        </span>
                      </div>
                    </TableCell>

                    {/* Channels */}
                    <TableCell>
                      {channelCount === 0 ? (
                        <span className="text-xs text-muted-foreground italic">None</span>
                      ) : (
                        <div className="flex gap-1.5">
                          {config.enableWhatsapp && (
                            <Badge
                              variant="outline"
                              className="text-[10px] gap-1 border-green-300 bg-green-50 text-green-700 px-1.5"
                            >
                              <MessageCircle className="w-2.5 h-2.5" /> WhatsApp
                            </Badge>
                          )}
                          {config.enableEmail && (
                            <Badge
                              variant="outline"
                              className="text-[10px] gap-1 border-blue-300 bg-blue-50 text-blue-700 px-1.5"
                            >
                              <Mail className="w-2.5 h-2.5" /> Email
                            </Badge>
                          )}
                        </div>
                      )}
                    </TableCell>

                    {/* Contact count */}
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Users className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className={config.contacts.length === 0 ? "text-muted-foreground text-xs" : ""}>
                          {config.contacts.length === 0
                            ? "No contacts"
                            : `${config.contacts.length} contact${config.contacts.length > 1 ? "s" : ""}`}
                        </span>
                      </div>
                    </TableCell>

                    {/* Last triggered */}
                    <TableCell>
                      {config.lastTriggeredAt ? (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {new Date(config.lastTriggeredAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">Never</span>
                      )}
                    </TableCell>

                    {/* Active toggle */}
                    <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                      <Switch
                        checked={config.isActive}
                        onCheckedChange={() => handleToggleActive(config)}
                      />
                    </TableCell>

                    {/* Row arrow */}
                    <TableCell>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Info note */}
      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        Notifications are triggered automatically by CRM events. Use{" "}
        <code className="text-[10px] bg-muted px-1 rounded">triggerNotification(key, data)</code> from
        your server actions to fire them.
      </p>

      {/* ─── Configure Modal ─────────────────────────────────────────────────── */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[580px] max-h-[90vh] overflow-y-auto">
          {selectedConfig && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">
                    {TRIGGER_META[selectedConfig.triggerKey]?.icon}
                  </span>
                  <div>
                    <DialogTitle className="text-base">{selectedConfig.triggerName}</DialogTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {TRIGGER_META[selectedConfig.triggerKey]?.description}
                    </p>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-5 py-2">
                {/* Channel toggles */}
                <div>
                  <h3 className="text-sm font-semibold mb-3">Notification Channels</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {/* WhatsApp */}
                    <div
                      className={`flex items-center justify-between rounded-lg border p-3 cursor-pointer transition-all ${editWhatsapp
                          ? "border-green-400 bg-green-50"
                          : "border-border bg-muted/30"
                        }`}
                      onClick={() => setEditWhatsapp((v) => !v)}
                    >
                      <div className="flex items-center gap-2">
                        <MessageCircle
                          className={`w-4 h-4 ${editWhatsapp ? "text-green-600" : "text-muted-foreground"}`}
                        />
                        <span className="text-sm font-medium">WhatsApp</span>
                      </div>
                      <Switch
                        checked={editWhatsapp}
                        onCheckedChange={setEditWhatsapp}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>

                    {/* Email */}
                    <div
                      className={`flex items-center justify-between rounded-lg border p-3 cursor-pointer transition-all ${editEmail
                          ? "border-blue-400 bg-blue-50"
                          : "border-border bg-muted/30"
                        }`}
                      onClick={() => setEditEmail((v) => !v)}
                    >
                      <div className="flex items-center gap-2">
                        <Mail
                          className={`w-4 h-4 ${editEmail ? "text-blue-600" : "text-muted-foreground"}`}
                        />
                        <span className="text-sm font-medium">Email</span>
                      </div>
                      <Switch
                        checked={editEmail}
                        onCheckedChange={setEditEmail}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  </div>
                  {!editWhatsapp && !editEmail && (
                    <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Enable at least one channel to receive
                      notifications.
                    </p>
                  )}
                </div>

                {/* Contacts */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold">
                      Recipients{" "}
                      <span className="text-muted-foreground font-normal">
                        ({editContacts.length})
                      </span>
                    </h3>
                    {!addingContact && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs gap-1"
                        onClick={() => setAddingContact(true)}
                      >
                        <Plus className="w-3 h-3" /> Add Contact
                      </Button>
                    )}
                  </div>

                  {/* Contact table */}
                  {editContacts.length > 0 && (
                    <div className="rounded-lg border overflow-hidden mb-3">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/30 hover:bg-muted/30">
                            <TableHead className="text-xs h-8">Name</TableHead>
                            <TableHead className="text-xs h-8">
                              <div className="flex items-center gap-1">
                                <MessageCircle className="w-3 h-3" /> WhatsApp
                              </div>
                            </TableHead>
                            <TableHead className="text-xs h-8">
                              <div className="flex items-center gap-1">
                                <Mail className="w-3 h-3" /> Email
                              </div>
                            </TableHead>
                            <TableHead className="w-8 h-8"></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {editContacts.map((contact, idx) => (
                            <TableRow key={idx}>
                              <TableCell className="text-xs py-2 font-medium">
                                {contact.name}
                              </TableCell>
                              <TableCell className="text-xs py-2 text-muted-foreground">
                                {contact.phoneNumber || (
                                  <span className="italic text-muted-foreground/50">—</span>
                                )}
                              </TableCell>
                              <TableCell className="text-xs py-2 text-muted-foreground">
                                {contact.email || (
                                  <span className="italic text-muted-foreground/50">—</span>
                                )}
                              </TableCell>
                              <TableCell className="py-2">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveContact(idx)}
                                  className="text-red-400 hover:text-red-600 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}

                  {editContacts.length === 0 && !addingContact && (
                    <div className="border rounded-lg p-6 text-center text-muted-foreground text-xs">
                      <Users className="w-6 h-6 mx-auto mb-2 opacity-30" />
                      No recipients added yet. Click &quot;Add Contact&quot; to add someone.
                    </div>
                  )}

                  {/* Add contact form */}
                  {addingContact && (
                    <div className="border rounded-lg p-3 space-y-2.5 bg-muted/20">
                      <p className="text-xs font-medium text-muted-foreground">New Recipient</p>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">
                            Name *
                          </label>
                          <Input
                            className="h-8 text-xs"
                            placeholder="Ravi Kumar"
                            value={newContact.name}
                            onChange={(e) =>
                              setNewContact((p) => ({ ...p, name: e.target.value }))
                            }
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">
                            Phone (WhatsApp)
                          </label>
                          <Input
                            className="h-8 text-xs"
                            placeholder="+91 98765 43210"
                            value={newContact.phoneNumber}
                            onChange={(e) =>
                              setNewContact((p) => ({ ...p, phoneNumber: e.target.value }))
                            }
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">
                            Email
                          </label>
                          <Input
                            className="h-8 text-xs"
                            type="email"
                            placeholder="ravi@example.com"
                            value={newContact.email}
                            onChange={(e) =>
                              setNewContact((p) => ({ ...p, email: e.target.value }))
                            }
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => {
                            setAddingContact(false);
                            setNewContact(emptyContact());
                          }}
                        >
                          Cancel
                        </Button>
                        <Button size="sm" className="h-7 text-xs" onClick={handleAddContact}>
                          <Plus className="w-3 h-3 mr-1" /> Add
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <DialogFooter className="gap-2 border-t pt-4">
                <Button
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="flex-1 sm:flex-none"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 sm:flex-none gap-2"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Update Notification
                    </>
                  )}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Page;