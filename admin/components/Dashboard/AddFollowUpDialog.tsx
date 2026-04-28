import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, ChevronsUpDown, Check } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';

interface AddFollowUpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date | null;
  onSuccess: () => void;
}

type TargetType = 'Lead' | 'Quotation' | 'Project';

export function AddFollowUpDialog({ open, onOpenChange, selectedDate, onSuccess }: AddFollowUpDialogProps) {
  const [targetType, setTargetType] = useState<TargetType>('Lead');
  const [entities, setEntities] = useState<any[]>([]);
  const [selectedEntityId, setSelectedEntityId] = useState<string>('');
  const [loadingEntities, setLoadingEntities] = useState(false);
  const [remarks, setRemarks] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openCombobox, setOpenCombobox] = useState(false);

  // Fetch entities when targetType changes or dialog opens
  useEffect(() => {
    if (!open) return;
    const fetchEntities = async () => {
      setLoadingEntities(true);
      setSelectedEntityId('');
      try {
        let url = '';
        if (targetType === 'Lead') url = '/api/leads?limit=1000';
        else if (targetType === 'Quotation') url = '/api/quotation?limit=1000';
        else if (targetType === 'Project') url = '/api/project?limit=1000';

        if (!url) return;

        const res = await fetch(url);
        if (!res.ok) throw new Error(`Failed to fetch ${targetType}s`);
        const data = await res.json();

        let items: any[] = [];
        // Normalize different API response structures
        if (targetType === 'Lead') {
          // leads API returns { leads: [...], totalItems, ... }
          const leadsArray = Array.isArray(data) ? data : data.leads || data.data || [];
          items = leadsArray.filter((l: any) =>
            l.leadStatus !== 'Cancelled' && l.leadStatus !== 'Rejected'
          );
          console.log('Fetched leads:', items); // Debug log
        } else if (targetType === 'Quotation') {
          // quotations API returns { data: [...], ... }
          const quotesArray = Array.isArray(data) ? data : data.quotations || data.data || [];
          items = quotesArray.filter((q: any) =>
            q.quotationStatus !== 'Cancelled' && q.quotationStatus !== 'Rejected'
          );
          console.log('Fetched quotations:', items);
        } else if (targetType === 'Project') {
          // projects API returns { allProjects: [...], counts: {} }
          const projectsArray = Array.isArray(data) ? data : data.allProjects || data.data || [];
          items = projectsArray.filter((p: any) =>
            p.pipelineStatus !== 'Closed' && p.pipelineStatus !== 'Cancelled'
          );
          console.log('Fetched projects:', items);
        }
        setEntities(items);
        if (items.length === 0) toast.info(`No active ${targetType}s found`);
      } catch (err: any) {
        console.error('Entity fetch error:', err);
        toast.error(`Could not load ${targetType}s: ${err.message}`);
      } finally {
        setLoadingEntities(false);
      }
    };
    fetchEntities();
  }, [targetType, open]);

  const getEntityLabel = (entity: any) => {
    if (targetType === 'Lead') {
      const client = entity.clientReference;
      const clientName = client?.companyName || client?.clientName || 'Unknown Client';
      return `${clientName} - ${entity.productReference || 'Lead'}`;
    }
    if (targetType === 'Quotation') {
      const client = entity.client;
      const clientName = client?.companyName || client?.clientName || 'Unknown Client';
      return `${clientName} - ${entity.productReference || 'Quotation'}`;
    }
    if (targetType === 'Project') {
      const client = entity.client;
      const clientName = client?.companyName || client?.clientName || 'Unknown Client';
      return `${clientName} - ${entity.projectName || 'Project'}`;
    }
    return entity._id;
  };

  const handleSave = async () => {
    if (!selectedEntityId) {
      toast.error('Please select an entity');
      return;
    }
    if (!remarks.trim()) {
      toast.error('Remarks are required');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        parentId: selectedEntityId,
        parentType: targetType,
        remarks: remarks.trim(),
        nextFollowUpDate: selectedDate ? selectedDate.toISOString().split('T')[0] : undefined,
      };

      const res = await fetch('/api/follow-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save follow-up');
      }

      toast.success('Follow-up added successfully');
      onSuccess(); // refresh calendar
      onOpenChange(false);
      setRemarks('');
      setSelectedEntityId('');
    } catch (err: any) {
      toast.error(err.message || 'Error saving follow-up');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Add Event</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Target Type</Label>
              <Select value={targetType} onValueChange={(val: TargetType) => setTargetType(val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Lead">Lead</SelectItem>
                  <SelectItem value="Quotation">Quotation</SelectItem>
                  <SelectItem value="Project">Project</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Select {targetType}</Label>
              <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openCombobox}
                    className="w-full justify-between font-normal h-9 px-3 text-sm"
                    disabled={loadingEntities}
                  >
                    {loadingEntities ? (
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="h-3 w-3 animate-spin" /> Loading...
                      </span>
                    ) : selectedEntityId ? (
                      <span className="truncate">
                        {getEntityLabel(entities.find((e) => e._id === selectedEntityId))}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Search...</span>
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[250px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder={`Search client or ${targetType.toLowerCase()}...`} />
                    <CommandList>
                      <CommandEmpty>No results found.</CommandEmpty>
                      <CommandGroup>
                        {entities.map((entity) => (
                          <CommandItem
                            key={entity._id}
                            value={getEntityLabel(entity)}
                            onSelect={() => {
                              setSelectedEntityId(entity._id);
                              setOpenCombobox(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedEntityId === entity._id ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {getEntityLabel(entity)}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Remarks</Label>
            <Textarea
              placeholder="Enter remarks..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="resize-none"
              rows={3}
              required
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}