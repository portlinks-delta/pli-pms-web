import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Loader2, Check, X, Plus } from 'lucide-react';
import { AddFollowUpDialog } from './AddFollowUpDialog';
import { useQueryState, parseAsString } from 'nuqs';
import { toast } from 'sonner';
import { useIconSize } from './DashboardShared';

// shadcn/ui components
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export const DashboardCalendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<any[]>([]);
  const [loadingCal, setLoadingCal] = useState(true);
  const [popupDay, setPopupDay] = useState<number | null>(null);
  const [popupPos, setPopupPos] = useState({ top: 0, left: 0 });
  const [markingPayment, setMarkingPayment] = useState<string | null>(null);
  const [calView, setCalView] = useQueryState('calView', parseAsString.withDefault('calendar'));
  const [showAddFollowUp, setShowAddFollowUp] = useState(false);
  const [selectedAddDate, setSelectedAddDate] = useState<Date | null>(null);
  const calendarPopupRef = useRef<HTMLDivElement>(null);

  const loaderSize = useIconSize(13);
  const chevronSize = useIconSize(15);
  const calIconSize = useIconSize(16);
  const xIconSize = useIconSize(14);
  const checkIconSize = useIconSize(12);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (calendarPopupRef.current && !calendarPopupRef.current.contains(event.target as Node)) {
        setPopupDay(null);
      }
    };
    if (popupDay !== null) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [popupDay]);

  const now = new Date();
  const cm = currentDate.getMonth();
  const cy = currentDate.getFullYear();
  const daysInMonth = new Date(cy, cm + 1, 0).getDate();
  const firstDay = new Date(cy, cm, 1).getDay();
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const fetchEvents = useCallback(() => {
    setLoadingCal(true);
    fetch(`/api/dashboard/calendar?month=${cm}&year=${cy}`)
      .then(r => r.json()).then(d => { if (d.calendarEvents) setEvents(d.calendarEvents); })
      .catch(console.error).finally(() => setLoadingCal(false));
  }, [cm, cy]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const changeMonth = (n: number) => {
    setCurrentDate(prev => { const d = new Date(prev); d.setMonth(d.getMonth() + n); return d; });
    setPopupDay(null);
  };

  const eventsForDay = (day: number) =>
    events.filter(e => { if (!e.date) return false; const d = new Date(e.date); return d.getDate() === day && d.getMonth() === cm && d.getFullYear() === cy; });

  const evStyle = (type: string, paid?: boolean): React.CSSProperties => {
    if (paid) return { background: '#f0fdf4', color: '#15803d', borderLeftColor: '#22c55e' };
    if (type === 'renewal') return { background: '#faf5ff', color: '#7c3aed', borderLeftColor: '#a855f7' };
    if (type === 'billing') return { background: '#f0fdf4', color: '#166534', borderLeftColor: '#22c55e' };
    return { background: '#fffbeb', color: '#92400e', borderLeftColor: '#f59e0b' };
  };

  const handleCellClick = (day: number, e: React.MouseEvent) => {
    const dayEvents = eventsForDay(day);
    if (!dayEvents.length) {
      setSelectedAddDate(new Date(cy, cm, day));
      setShowAddFollowUp(true);
      return;
    }
    setPopupPos({ top: Math.min(e.clientY + 10, window.innerHeight - 440), left: Math.min(Math.max(10, e.clientX - 160), window.innerWidth - 350) });
    setPopupDay(day);
  };

  const handleToggle = async (ev: any) => {
    if (markingPayment) return;
    setMarkingPayment(ev.id);
    try {
      const body: any = { projectId: ev.projectId, serviceId: ev.serviceId, cycleDate: ev.date, type: ev.type === 'renewal' ? 'renewal' : 'billing' };
      if (!ev.isPaid) body.amount = ev.value || 0;
      const res = await fetch('/api/projects/payment', { method: ev.isPaid ? 'DELETE' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.ok) {
        setEvents(prev => prev.map(e => e.id === ev.id ? { ...e, isPaid: !ev.isPaid } : e));
        ev.isPaid ? toast.success('Payment undone') : toast.success(`₹${(ev.value || 0).toLocaleString()} collected`);
      }
    } catch { toast.error('Failed to update payment status'); }
    finally { setMarkingPayment(null); }
  };

  const billing = events.filter(e => e.type === 'billing' || e.type === 'renewal');
  const totalBill = billing.reduce((s, e) => s + (e.value || 0), 0);
  const collected = billing.filter(e => e.isPaid).reduce((s, e) => s + (e.value || 0), 0);
  const outstanding = totalBill - collected;
  const followUps = events.filter(e => e.type === 'followup').length;
  const collectPct = totalBill > 0 ? Math.round((collected / totalBill) * 100) : 0;
  const popupEvs = popupDay ? eventsForDay(popupDay) : [];
  const sortedEvs = [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <TooltipProvider>
      <Card className="w-full py-4 ">
        {/* Header with controls */}
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-muted rounded-lg">
                <Calendar size={calIconSize} className="text-muted-foreground" />
              </div>
              <div>
                <CardTitle className="text-base">Operation Calendar</CardTitle>
                {loadingCal && <Loader2 size={loaderSize} className="animate-spin text-muted-foreground mt-1" />}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* View toggle */}
              <div className="flex border rounded-md overflow-hidden">
                {(['calendar', 'list'] as const).map(v => (
                  <Button
                    key={v}
                    variant={calView === v ? 'default' : 'ghost'}
                    size="sm"
                    className="rounded-none px-3 text-xs capitalize"
                    onClick={() => setCalView(v)}
                  >
                    {v}
                  </Button>
                ))}
              </div>
              {/* Month navigation */}
              <div className="flex items-center gap-1">
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => changeMonth(-1)}>
                  <ChevronLeft size={chevronSize} />
                </Button>
                <Badge variant="secondary" className="px-3 py-1 text-sm font-medium">
                  {MONTHS[cm]} {cy}
                </Badge>
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => changeMonth(1)}>
                  <ChevronRight size={chevronSize} />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {calView === 'calendar' ? (
            // Calendar Grid (Tailwind)
            <div className="grid grid-cols-7 gap-1 text-center">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="text-xs font-bold text-muted-foreground uppercase tracking-wide py-2">
                  {d}
                </div>
              ))}
              {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const evs = eventsForDay(day);
                const isToday = day === now.getDate() && cm === now.getMonth() && cy === now.getFullYear();
                return (
                  <div
                    key={day}
                    onClick={(e) => handleCellClick(day, e)}
                    className={`
                      relative flex flex-col items-center p-2 rounded-lg cursor-pointer transition-colors
                      ${isToday ? 'bg-primary/10 ring-1 ring-primary' : 'hover:bg-muted'}
                      ${evs.length ? 'font-semibold' : ''}
                    `}
                  >
                    <span className="text-sm">{day}</span>
                    <div className="flex gap-0.5 mt-1 flex-wrap justify-center">
                      {evs.slice(0, 3).map((ev: any, idx: number) => (
                        <div
                          key={idx}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            background: ev.isPaid ? '#22c55e' : ev.type === 'renewal' ? '#a855f7' : ev.type === 'billing' ? '#22c55e' : '#f59e0b'
                          }}
                        />
                      ))}
                      {evs.length > 3 && (
                        <span className="text-[10px] text-muted-foreground font-medium ml-0.5">+{evs.length - 3}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            // List View
            <ScrollArea className="h-[420px] pr-2">
              <div className="space-y-2">
                {sortedEvs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                    <Calendar size={calIconSize * 2} className="opacity-20 mb-3" />
                    <p className="text-sm">No events scheduled for this month</p>
                  </div>
                ) : (
                  sortedEvs.map((ev, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 p-3 rounded-lg border-l-4 bg-muted/30"
                      style={{ borderLeftColor: ev.type === 'renewal' ? '#a855f7' : ev.type === 'billing' ? '#22c55e' : '#f59e0b' }}
                    >
                      <div className="min-w-[50px] text-center">
                        <div className="text-lg font-bold text-foreground">{new Date(ev.date).getDate()}</div>
                        <div className="text-xs font-semibold text-muted-foreground uppercase">{MONTHS[new Date(ev.date).getMonth()].slice(0, 3)}</div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{ev.title}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                          <span className="capitalize">{ev.type === 'renewal' ? 'Project Billing' : ev.type === 'billing' ? 'Service Billing' : ev.type}</span>
                          {ev.projectTitle && <span>· {ev.projectTitle}</span>}
                          {ev.value && ev.value > 0 && <span>· ₹{ev.value.toLocaleString()}</span>}
                        </div>
                      </div>
                      {(ev.type === 'billing' || ev.type === 'renewal') && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="sm"
                              variant={ev.isPaid ? "outline" : "default"}
                              className="h-7 w-7 p-0"
                              onClick={() => handleToggle(ev)}
                              disabled={!!markingPayment}
                            >
                              {markingPayment === ev.id ? (
                                <Loader2 size={checkIconSize} className="animate-spin" />
                              ) : (
                                <Check size={checkIconSize} strokeWidth={3} />
                              )}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>{ev.isPaid ? 'Mark as pending' : 'Mark as collected'}</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          )}
        </CardContent>

        {/* Stats Summary Footer */}
        <CardFooter className="flex flex-wrap gap-3 pt-2 border-t">
          <div className="flex-1 text-center p-2 bg-muted/50 rounded-lg">
            <p className="text-xs font-semibold text-muted-foreground uppercase">Target</p>
            <p className="text-base font-bold">₹{totalBill.toLocaleString()}</p>
          </div>
          <div className="flex-1 text-center p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <p className="text-xs font-semibold text-green-700 dark:text-green-300 uppercase">Collected</p>
            <p className="text-base font-bold text-green-700 dark:text-green-300">₹{collected.toLocaleString()} <span className="text-xs opacity-70">({collectPct}%)</span></p>
          </div>
          <div className={`flex-1 text-center p-2 rounded-lg ${outstanding > 0 ? 'bg-red-50 dark:bg-red-900/20' : 'bg-muted/50'}`}>
            <p className={`text-xs font-semibold uppercase ${outstanding > 0 ? 'text-red-700 dark:text-red-300' : 'text-muted-foreground'}`}>Due</p>
            <p className={`text-base font-bold ${outstanding > 0 ? 'text-red-700 dark:text-red-300' : ''}`}>₹{outstanding.toLocaleString()}</p>
          </div>
        </CardFooter>
      </Card>

      {/* POPUP */}
      {popupDay !== null && (
        <div
          ref={calendarPopupRef}
          className="fixed z-50 w-80 bg-popover text-popover-foreground rounded-lg shadow-xl border animate-in fade-in-0 zoom-in-95"
          style={{ top: popupPos.top, left: popupPos.left }}
        >
          <div className="flex items-center justify-between p-3 border-b">
            <h3 className="text-sm font-semibold">Events on {popupDay} {MONTHS[cm]}</h3>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setPopupDay(null)}>
              <X size={xIconSize} />
            </Button>
          </div>
          <div className="p-3 space-y-2 max-h-96 overflow-y-auto">
            {popupEvs.map((ev, i) => (
              <div
                key={i}
                className="p-2 rounded-md border-l-4"
                style={evStyle(ev.type, ev.isPaid)}
              >
                <div className="flex justify-between items-start gap-2 mb-1">
                  <p className="text-xs font-semibold">{ev.title}</p>
                  <Badge variant="outline" className="text-[10px] uppercase">
                    {ev.type === 'renewal' ? 'Project Billing' : ev.type === 'billing' ? 'Service Billing' : ev.type}
                  </Badge>
                </div>
                {ev.projectTitle && <p className="text-[11px] text-muted-foreground font-medium">{ev.projectTitle}</p>}
                {ev.clientName && <p className="text-[11px] text-muted-foreground mb-1">Client: {ev.clientName}</p>}
                <div className="flex justify-between items-center mt-1">
                  {ev.value && <span className="text-sm font-bold">₹{ev.value.toLocaleString()}</span>}
                  {(ev.type === 'billing' || ev.type === 'renewal') && (
                    <Button
                      size="sm"
                      variant={ev.isPaid ? "outline" : "default"}
                      className="h-7 text-xs"
                      onClick={() => handleToggle(ev)}
                      disabled={!!markingPayment}
                    >
                      {markingPayment === ev.id ? <Loader2 size={12} className="animate-spin mr-1" /> : null}
                      {ev.isPaid ? 'Mark Pending' : 'Mark Collected'}
                    </Button>
                  )}
                </div>
              </div>
            ))}
            
            <Separator className="my-2" />
            <Button 
              variant="outline" 
              className="w-full h-8 text-xs gap-2" 
              onClick={() => {
                setSelectedAddDate(new Date(cy, cm, popupDay!));
                setShowAddFollowUp(true);
                setPopupDay(null);
              }}
            >
              <Plus size={14} /> Add Follow-up
            </Button>
          </div>
        </div>
      )}

      <AddFollowUpDialog 
        open={showAddFollowUp} 
        onOpenChange={setShowAddFollowUp}
        selectedDate={selectedAddDate}
        onSuccess={fetchEvents}
      />
    </TooltipProvider>
  );
};