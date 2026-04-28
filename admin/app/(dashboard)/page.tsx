'use client';

import { useEffect, useState, useMemo, useCallback, useRef, Suspense } from 'react';
import {
  Users, FileText, Briefcase, Ticket as TicketIcon, TrendingUp, Clock,
  PieChart as PieChartIcon, Calendar, ArrowUpRight, ArrowDownRight,
  BarChart3, Building2, Banknote, Check, ChevronDown, Target, Activity,
  Layers, UserCheck, AlertTriangle, CheckCircle2, IndianRupee, Zap,
  GitCompare, ListChecks, TrendingDown, Minus, RefreshCw, ExternalLink,
  Info, Search, X, MessageCircle, Send, ThumbsUp, XCircle, Timer, Shield,
  Flame, Pause, CheckSquare,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { formatDateDDMMYYYY } from '@/utils/dateUtils';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { DashboardCalendar } from '@/components/Dashboard/DashboardCalendar';
import { LeadFunnelChart, ProjectPriorityChart, RevenueForecastChart, TicketLoadChart, TrendsAreaChart } from '@/components/Dashboard/DashboardCharts';
import { fetchDashboardStats } from '@/service/dashboard';

// shadcn/ui imports
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];
const STATUS_COLORS: Record<string, string> = {
  New: '#3b82f6', 'In Progress': '#f59e0b', Converted: '#10b981', Cancelled: '#ef4444', Lost: '#ef4444', Pending: '#94a3b8',
};
const PHASE_COLORS: Record<string, string> = {
  Planning: '#8b5cf6', Development: '#3b82f6', Testing: '#f59e0b', Deployment: '#06b6d4',
  'Go-Live': '#10b981', Maintenance: '#84cc16', Completed: '#22c55e', 'Not Started': '#94a3b8',
};

// ---------- Helper Components ----------
const AnimatedNum = ({ value, ready }: { value: number; ready: boolean }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (ready) setDisplay(value);
    else setDisplay(0);
  }, [value, ready]);
  return <>{display.toLocaleString()}</>;
};

// Status badge using shadcn Badge
const StatusBadge = ({ status }: { status: string }) => {
  let variant: 'default' | 'secondary' | 'destructive' | 'outline' = 'secondary';
  if (status === 'Converted' || status === 'Approved' || status === 'Closed' || status === 'Delivered') variant = 'default';
  else if (status === 'In Progress' || status === 'InProgress' || status === 'Follow-up') variant = 'secondary';
  else if (status === 'Cancelled' || status === 'Rejected') variant = 'destructive';
  else if (status === 'High') variant = 'destructive';
  else variant = 'outline';

  return <Badge variant={variant}>{status}</Badge>;
};

// ---------- Main Dashboard Component ----------
const DashboardContent = () => {
  const getCurrentFY = () => {
    const t = new Date();
    const y = t.getFullYear();
    return t.getMonth() >= 3 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
  };

  // State (replaces nuqs)
  const [selectedFY, setSelectedFY] = useState(getCurrentFY());
  const [filters, setFilters] = useState<string[]>(['Leads', 'Quotations', 'Projects', 'Tickets']);
  const [activitySearch, setActivitySearch] = useState('');
  const [activityTab, setActivityTab] = useState('All');
  const [visibleCards, setVisibleCards] = useState<string[]>([
    'stats', 'kpis', 'fy-comparison', 'activity-deadlines'
  ]);

  // Data & loading
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [countersReady, setCountersReady] = useState(false);

  const router = useRouter();

  // Data loading
  const load = useCallback(() => {
    setLoading(true);
    setCountersReady(false);
    fetchDashboardStats(selectedFY)
      .then((d: any) => { setData(d); setTimeout(() => setCountersReady(true), 120); })
      .catch(() => toast.error('Failed to load dashboard statistics'))
      .finally(() => setLoading(false));
  }, [selectedFY]);

  useEffect(() => { load(); }, [load]);

  // Helper to get FY dates for navigation
  const getFYDates = (fy: string) => {
    if (fy === 'all') return { startDate: '', endDate: '' };
    const [sy, ey] = fy.split('-').map(Number);
    return { startDate: `${sy}-04-01`, endDate: `${ey}-03-31` };
  };

  const navTo = (path: string, extra: Record<string, string> = {}) => {
    const { startDate, endDate } = getFYDates(selectedFY);
    const p = new URLSearchParams();
    if (startDate) p.set('startDate', startDate);
    if (endDate) p.set('endDate', endDate);
    Object.entries(extra).forEach(([k, v]) => p.set(k, v));
    router.push(`${path}?${p.toString()}`);
  };

  // Derived data
  const currentFY = useMemo(() => {
    if (!selectedFY || selectedFY === 'all') return { start: '', end: '' };
    const [startYear, endYear] = selectedFY.split('-').map(Number);
    return { start: `${startYear}-04-01`, end: `${endYear}-03-31` };
  }, [selectedFY]);

  const revenueVelocity = useMemo(() => {
    if (!data?.trends || data.trends.length < 6) return null;
    const recent = data.trends.slice(-3).reduce((s: number, m: any) => s + (m.Revenue || 0), 0);
    const before = data.trends.slice(-6, -3).reduce((s: number, m: any) => s + (m.Revenue || 0), 0);
    return before === 0 ? null : ((recent - before) / before * 100).toFixed(1);
  }, [data]);

  const leadVelocity = useMemo(() => {
    if (!data?.trends || data.trends.length < 6) return null;
    const recent = data.trends.slice(-3).reduce((s: number, m: any) => s + (m.Leads || 0), 0);
    const before = data.trends.slice(-6, -3).reduce((s: number, m: any) => s + (m.Leads || 0), 0);
    return before === 0 ? null : ((recent - before) / before * 100).toFixed(1);
  }, [data]);

  const filteredActivities = useMemo(() => {
    if (!data) return [];
    let list = data.recentActivities || [];
    if (activityTab !== 'All') list = list.filter((a: any) => a.type === activityTab);
    if (activitySearch.trim()) {
      const q = activitySearch.toLowerCase();
      list = list.filter((a: any) => a.title?.toLowerCase().includes(q) || a.id?.toLowerCase().includes(q) || a.status?.toLowerCase().includes(q));
    }
    return activityTab === 'All' ? list.slice(0, 10) : list;
  }, [data, activityTab, activitySearch]);

  const hasLeads = filters.includes('Leads');
  const hasQuotations = filters.includes('Quotations');
  const hasProjects = filters.includes('Projects');
  const hasTickets = filters.includes('Tickets');
  const hasFinance = filters.includes('Finance');

  if (loading) return <DashboardSkeleton />;
  if (!data) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
      <AlertTriangle className="w-12 h-12 text-destructive" />
      <p className="text-destructive font-semibold">Error loading dashboard data.</p>
      <Button onClick={load} variant="outline">
        <RefreshCw className="w-4 h-4 mr-2" /> Retry
      </Button>
    </div>
  );

  // Helper: MetricRow (clickable) - using shadcn Card-like styling
  const MetricRow = ({ icon: Icon, label, value, color, onClick, isCurrency = false }: any) => (
    <div
      onClick={onClick ? (e: any) => { e.stopPropagation(); onClick(); } : undefined}
      className={`flex items-center gap-2 py-1.5 px-2 rounded-md transition-colors ${onClick ? 'cursor-pointer hover:bg-accent' : ''}`}
    >
      <div className="w-7 h-7 rounded-md bg-opacity-10 flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}20` }}>
        <Icon className="w-3.5 h-3.5" style={{ color }} />
      </div>
      <span className="text-xs font-semibold text-muted-foreground flex-1 truncate">{label}</span>
      <span className="text-sm font-extrabold text-foreground tabular-nums">
        {isCurrency ? `₹${typeof value === 'number' ? value.toLocaleString() : value}` : typeof value === 'number' ? value.toLocaleString() : value}
      </span>
    </div>
  );

  // Build stat cards (Leads, Quotations, Projects, Tickets) using shadcn Card
  const biCards: React.ReactNode[] = [];

  if (hasLeads && data.leadBreakdown) {
    const lb = data.leadBreakdown;
    const needsAction = lb.new + lb.inProgress;
    biCards.push(
      <Card key="lead-card" className="py-4 flex flex-col h-full overflow-hidden">
        <div className="cursor-pointer relative" onClick={() => navTo('/leads')}>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div>
                <CardDescription className="text-xs font-bold uppercase tracking-wider">Leads</CardDescription>
                <CardTitle className="text-2xl">
                  <AnimatedNum value={data.stats.totalLeads} ready={countersReady} />
                </CardTitle>
              </div>
              <div className="p-2 bg-primary/10 rounded-lg"><Users className="w-5 h-5 text-primary" /></div>
            </div>
            {leadVelocity && (
              <div className="flex items-center gap-1 mt-1 text-xs font-bold text-green-600 dark:text-green-400">
                <Zap className="w-3 h-3" />{Number(leadVelocity) >= 0 ? '+' : ''}{leadVelocity}% velocity
              </div>
            )}
          </CardHeader>
        </div>
        <Separator />
        <CardContent className="p-3 grid grid-cols-2 gap-1">
          <MetricRow icon={Zap} label="New" value={lb.new} color="#3b82f6" onClick={() => navTo('/leads', { status: 'New' })} />
          <MetricRow icon={Clock} label="In Progress" value={lb.inProgress} color="#f59e0b" onClick={() => navTo('/leads', { status: 'In Progress' })} />
          <MetricRow icon={CheckCircle2} label="Converted" value={lb.converted} color="#10b981" onClick={() => navTo('/leads', { status: 'Converted' })} />
          <MetricRow icon={XCircle} label="Cancelled" value={lb.cancelled} color="#ef4444" onClick={() => navTo('/leads', { status: 'Cancelled' })} />
        </CardContent>
        <div className="mt-auto border-t p-3">
          <MetricRow icon={AlertTriangle} label="Needs Action" value={needsAction} color="#f97316" onClick={() => navTo('/leads', { status: 'Needs-Action' })} />
        </div>
      </Card>
    );
  }

  if (hasQuotations && data.quotationBreakdown) {
    const qb = data.quotationBreakdown;
    biCards.push(
      <Card key="quote-card" className="py-4 flex flex-col h-full overflow-hidden">
        <div className="cursor-pointer relative" onClick={() => navTo('/quotations')}>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div>
                <CardDescription className="text-xs font-bold uppercase tracking-wider">Quotations</CardDescription>
                <CardTitle className="text-2xl">
                  <AnimatedNum value={data.stats.totalQuotations} ready={countersReady} />
                </CardTitle>
              </div>
              <div className="p-2 bg-amber-500/10 rounded-lg"><FileText className="w-5 h-5 text-amber-600" /></div>
            </div>
            {data.stats.quoteGrowth && (
              <div className="flex items-center gap-1 mt-1 text-xs font-bold text-green-600 dark:text-green-400">
                {data.stats.quoteGrowth.startsWith('-') ? <ArrowDownRight className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}{data.stats.quoteGrowth} vs prev. FY
              </div>
            )}
          </CardHeader>
        </div>
        <Separator />
        <CardContent className="p-3 grid grid-cols-2 gap-1">
          <MetricRow icon={Send} label="Sent" value={qb.sent} color="#3b82f6" onClick={() => navTo('/quotations', { status: 'Sent' })} />
          <MetricRow icon={MessageCircle} label="Follow-up" value={qb.followUp} color="#f59e0b" onClick={() => navTo('/quotations', { status: 'Follow-up' })} />
          <MetricRow icon={ThumbsUp} label="Approved" value={qb.approved} color="#10b981" onClick={() => navTo('/quotations', { status: 'Approved' })} />
          <MetricRow icon={XCircle} label="Rejected" value={qb.rejected} color="#ef4444" onClick={() => navTo('/quotations', { status: 'Rejected' })} />
          <MetricRow icon={CheckCircle2} label="Converted" value={qb.converted} color="#22c55e" onClick={() => navTo('/quotations', { status: 'Converted' })} />
        </CardContent>
        <div className="mt-auto border-t p-3 space-y-2">
          <MetricRow icon={AlertTriangle} label="Needs Action" value={qb.sent + qb.followUp} color="#f97316" onClick={() => navTo('/quotations', { status: 'Needs-Action' })} />
          <MetricRow icon={IndianRupee} label="Pipeline Value" value={qb.pipelineValue} color="#8b5cf6" isCurrency />
        </div>
      </Card>
    );
  }

  if (hasProjects && data.projectBreakdown) {
    const pb = data.projectBreakdown;
    biCards.push(
      <Card key="proj-card" className="py-4 flex flex-col h-full overflow-hidden">
        <div className="cursor-pointer relative" onClick={() => navTo('/projects')}>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div>
                <CardDescription className="text-xs font-bold uppercase tracking-wider">Projects</CardDescription>
                <CardTitle className="text-2xl">
                  <AnimatedNum value={data.stats.totalActiveProjects} ready={countersReady} />
                </CardTitle>
              </div>
              <div className="p-2 bg-green-500/10 rounded-lg"><Briefcase className="w-5 h-5 text-green-600" /></div>
            </div>
            {revenueVelocity && (
              <div className="flex items-center gap-1 mt-1 text-xs font-bold text-green-600 dark:text-green-400">
                <Zap className="w-3 h-3" />{Number(revenueVelocity) >= 0 ? '+' : ''}{revenueVelocity}% velocity
              </div>
            )}
          </CardHeader>
        </div>
        <Separator />
        <CardContent className="p-3 grid grid-cols-3 gap-1">
          <MetricRow icon={CheckCircle2} label="Active" value={pb.active} color="#10b981" onClick={() => navTo('/projects', { pipeline: 'Active' })} />
          <MetricRow icon={Pause} label="On Hold" value={pb.onHold} color="#f59e0b" onClick={() => navTo('/projects', { pipeline: 'On Hold' })} />
          <MetricRow icon={XCircle} label="Closed" value={pb.closed} color="#ef4444" onClick={() => navTo('/projects', { pipeline: 'Closed' })} />
        </CardContent>
        <div className="border-t p-3 grid grid-cols-2 gap-1">
          <MetricRow icon={Target} label="UAT" value={pb.uatPhase} color="#f59e0b" onClick={() => navTo('/projects', { phase: 'UAT' })} />
          <MetricRow icon={Layers} label="Deploy" value={pb.deploymentPhase} color="#3b82f6" onClick={() => navTo('/projects', { phase: 'Deployment' })} />
          <MetricRow icon={CheckSquare} label="Delivery" value={pb.deliveryPhase} color="#10b981" onClick={() => navTo('/projects', { phase: 'Delivery' })} />
          <MetricRow icon={Zap} label="Go-Live" value={pb.goLivePhase} color="#8b5cf6" onClick={() => navTo('/projects', { phase: 'GoLive' })} />
        </div>
        <div className="border-t p-3 space-y-2 mt-auto">
          <MetricRow icon={IndianRupee} label="Active Value" value={pb.totalCosting} color="#10b981" isCurrency />
          {pb.overdue > 0 && <MetricRow icon={AlertTriangle} label="Overdue" value={pb.overdue} color="#ef4444" onClick={() => navTo('/projects', { overdue: 'true' })} />}
          {pb.highPriority > 0 && <MetricRow icon={Flame} label="High Priority" value={pb.highPriority} color="#f97316" onClick={() => navTo('/projects', { priority: 'High' })} />}
        </div>
      </Card>
    );
  }

  if (hasTickets && data.ticketBreakdown) {
    const tb = data.ticketBreakdown;
    const totalTickets = tb.open + tb.inProgress + tb.closed;
    biCards.push(
      <Card key="ticket-card" className="py-4 flex flex-col h-full overflow-hidden">
        <div className="cursor-pointer relative" onClick={() => navTo('/tickets')}>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div>
                <CardDescription className="text-xs font-bold uppercase tracking-wider">Tickets</CardDescription>
                <CardTitle className="text-2xl">
                  <AnimatedNum value={data.stats.totalOpenTickets} ready={countersReady} />
                </CardTitle>
              </div>
              <div className="p-2 bg-red-500/10 rounded-lg"><TicketIcon className="w-5 h-5 text-red-600" /></div>
            </div>
            <div className="text-xs font-semibold text-muted-foreground mt-1">Open Queue</div>
          </CardHeader>
        </div>
        <Separator />
        <CardContent className="p-3 grid grid-cols-3 gap-1">
          <MetricRow icon={Clock} label="Open" value={tb.open} color="#f59e0b" onClick={() => navTo('/tickets', { status: 'Open' })} />
          <MetricRow icon={Zap} label="In Prog" value={tb.inProgress} color="#3b82f6" onClick={() => navTo('/tickets', { status: 'In_Progress' })} />
          <MetricRow icon={CheckCircle2} label="Closed" value={tb.closed} color="#10b981" onClick={() => navTo('/tickets', { status: 'Closed' })} />
        </CardContent>
        <div className="border-t p-3 grid grid-cols-3 gap-1">
          <MetricRow icon={Flame} label="High" value={tb.highPriority} color="#ef4444" onClick={() => navTo('/tickets', { priority: 'High' })} />
          <MetricRow icon={Shield} label="Medium" value={tb.mediumPriority} color="#f59e0b" onClick={() => navTo('/tickets', { priority: 'Medium' })} />
          <MetricRow icon={Minus} label="Low" value={tb.lowPriority} color="#94a3b8" onClick={() => navTo('/tickets', { priority: 'Low' })} />
        </div>
        <div className="border-t p-3 mt-auto space-y-2">
          <MetricRow icon={Timer} label="Avg Resolution" value={tb.avgResolutionDays ? `${tb.avgResolutionDays}d` : '—'} color="#06b6d4" />
          <MetricRow icon={ListChecks} label="Total Tickets" value={totalTickets} color="#64748b" onClick={() => navTo('/tickets')} />
        </div>
      </Card>
    );
  }

  // Build sections array (same logic, just UI revamped)
  const sections: Array<{ id: string; component: React.ReactNode }> = [];

  // Stats cards section
  if (biCards.length > 0) {
    sections.push({
      id: 'stats',
      component: <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">{biCards}</div>
    });
  }

  // Monthly Trends
  if (hasLeads || hasQuotations || hasProjects || hasFinance) {
    sections.push({
      id: 'trends',
      component: (
        <Card className="py-4" >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-muted rounded-lg"><BarChart3 className="w-4 h-4" /></div>
              <div>
                <CardTitle>Monthly Trends</CardTitle>
                <CardDescription>{selectedFY === 'all' ? 'All Time' : `FY ${selectedFY}`}</CardDescription>
              </div>
            </div>
            <Badge variant="outline">{data.trends.length} months</Badge>
          </CardHeader>
          <CardContent className="h-[32rem] p-4">
            <TrendsAreaChart data={data.trends} hasLeads={hasLeads} hasQuotations={hasQuotations} hasProjects={hasProjects} hasFinance={hasFinance} />
          </CardContent>
        </Card>
      )
    });
  }

  // Calendar + Strategic sidebar (Finance)
  if (hasFinance) {
    const fc = [
      ...(hasProjects ? [{ lbl: 'Active Projects Value', val: `₹${data.commercialValue.activeProjects.toLocaleString()}`, sub: `Avg ₹${Math.round(data.commercialValue.avgProjectValue).toLocaleString()} / project`, borderColor: '#10b981', icon: Briefcase }] : []),
      ...(hasQuotations ? [{ lbl: 'Total Quotations Value', val: `₹${data.commercialValue.totalConvertedQuotes.toLocaleString()}`, sub: `Avg ₹${Math.round(data.commercialValue.avgQuoteValue).toLocaleString()} / quote`, borderColor: '#3b82f6', icon: FileText }] : []),
    ];
    const showClients = hasProjects && data.strategic?.topClients?.length > 0;
    const showServices = hasLeads && data.strategic?.topServices?.length > 0;
    const showStaff = hasProjects && data.strategic?.staffDistribution?.length > 0;
    const hasSidebar = showClients || showServices || showStaff;

    sections.push({
      id: 'calendar-strategic',
      component: (
        <div className={`grid ${hasSidebar ? 'lg:grid-cols-[1fr_360px]' : 'grid-cols-1'} gap-6`}>
          <div className="space-y-6 h-auto">
            <Card className="py-4"><CardContent className="p-0"><DashboardCalendar /></CardContent></Card>
            {showServices && (
              <Card className="py-4 w-auto ">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-muted rounded-lg"><TrendingUp className="w-4 h-4" /></div>
                    <div>
                      <CardTitle>Top Services</CardTitle>
                      <CardDescription>by lead count</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.strategic.topServices.map((s: any, i: number) => (
                    <div key={i}>
                      <div className="flex justify-between gap-2 mb-1">
                        <span className="text-sm font-semibold truncate">{s.name}</span>
                        <Badge variant="outline">{s.value} leads</Badge>
                      </div>
                      <Progress value={(s.value / data.strategic.topServices[0]?.value) * 100} className="h-1" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
          {hasSidebar && (
            <div className="space-y-4">
              {showClients && (
                <Card className="py-4">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-muted rounded-lg"><Building2 className="w-4 h-4" /></div>
                      <div>
                        <CardTitle>Top Clients</CardTitle>
                        <CardDescription>by project value</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {data.strategic.topClients.map((c: any, i: number) => (
                      <div key={i}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm">{['🥇', '🥈', '🥉'][i] || `${i + 1}.`}</span>
                          <span className="flex-1 text-sm font-semibold truncate">{c.name}</span>
                          <Badge variant="secondary">₹{c.value.toLocaleString()}</Badge>
                        </div>
                        <Progress value={(c.value / data.strategic.topClients[0]?.value) * 100} className="h-1" />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
              {fc.length > 0 && (
                <div className="grid grid-cols-1 gap-6">
                  {fc.map((c, i) => (
                    <Card key={i} className="py-4 relative overflow-hidden" style={{ borderLeftColor: c.borderColor, borderLeftWidth: '4px' }}>
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <CardDescription className="text-xs font-bold uppercase tracking-wider">{c.lbl}</CardDescription>
                          <div className="p-2 bg-muted rounded-lg"><c.icon className="w-5 h-5" /></div>
                        </div>
                        <CardTitle className="text-2xl font-extrabold mb-1">{c.val}</CardTitle>
                        <CardDescription>{c.sub}</CardDescription>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              )}

              {showStaff && (
                <Card className="py-4">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-muted rounded-lg"><UserCheck className="w-4 h-4" /></div>
                      <div>
                        <CardTitle>Staff Workload</CardTitle>
                        <CardDescription>active projects</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {data.strategic.staffDistribution.slice(0, 6).map((s: any, i: number) => {
                      const pct = (s.value / data.strategic.staffDistribution[0]?.value) * 100;
                      const over = s.value >= 5;
                      const warn = !over && s.value >= 3;
                      return (
                        <div key={i}>
                          <div className="flex justify-between gap-2 mb-1">
                            <span className="text-sm font-semibold truncate">{s.name || 'Unassigned'}</span>
                            <Badge variant={over ? "destructive" : warn ? "default" : "secondary"}>{s.value} proj{over ? ' ⚠' : ''}</Badge>
                          </div>
                          <Progress value={pct} className="h-1" />
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              )}
            </div>
          )}

        </div>
      )
    });
  }

  // Revenue vs Forecast
  if (hasFinance && hasProjects && data.trends?.some((t: any) => t.Forecast > 0 || t.Revenue > 0)) {
    const rfData = data.trends.map((t: any) => ({ name: t.name, Revenue: t.Revenue || 0, Forecast: t.Forecast || 0 }));
    const totalRev = rfData.reduce((s: number, m: any) => s + m.Revenue, 0);
    const totalFore = rfData.reduce((s: number, m: any) => s + m.Forecast, 0);
    const attain = totalFore > 0 ? Math.round((totalRev / totalFore) * 100) : 0;
    const best = [...rfData].sort((a, b) => b.Revenue - a.Revenue)[0];
    const attColor = attain >= 100 ? '#10b981' : attain >= 80 ? '#f59e0b' : '#ef4444';

    sections.push({
      id: 'revenue-forecast',
      component: (
        <div className="grid lg:grid-cols-[1fr_320px] gap-6">
          <Card className='py-4'>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-muted rounded-lg"><GitCompare className="w-4 h-4" /></div>
                <div>
                  <CardTitle>Revenue vs Forecast</CardTitle>
                  <CardDescription>actuals vs projected</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="h-[30rem] p-4">
              <RevenueForecastChart rfData={rfData} />
            </CardContent>
          </Card>
          <Card className="py-4">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-muted rounded-lg"><IndianRupee className="w-4 h-4" /></div>
                <CardTitle>Revenue Summary</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                <p className="text-xs font-semibold text-green-700 dark:text-green-300">Total Revenue</p>
                <p className="text-2xl font-extrabold text-green-900 dark:text-green-100">₹{totalRev.toLocaleString()}</p>
              </div>
              <div className="bg-cyan-50 dark:bg-cyan-900/20 rounded-lg p-4">
                <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-300">Total Forecast</p>
                <p className="text-2xl font-extrabold text-cyan-900 dark:text-cyan-100">₹{totalFore.toLocaleString()}</p>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs font-semibold text-muted-foreground">Attainment</span>
                  <span className="text-sm font-bold" style={{ color: attColor }}>{attain}%</span>
                </div>
                <Progress value={attain} className="h-2" />
              </div>
              {best && (
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">Best Month</p>
                  <p className="font-bold">{best.name}</p>
                  <p className="text-sm text-muted-foreground">₹{best.Revenue.toLocaleString()}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )
    });
  }

  // FY Comparison Table
  if (selectedFY !== 'all' && (hasLeads || hasQuotations || hasProjects)) {
    const rows = [
      { lbl: 'Leads', cur: data.stats.totalLeads, rate: data.stats.leadGrowth, show: hasLeads, icon: '👥' },
      { lbl: 'Quotations', cur: data.stats.totalQuotations, rate: data.stats.quoteGrowth, show: hasQuotations, icon: '📄' },
      { lbl: 'Active Projects', cur: data.stats.totalActiveProjects, rate: data.stats.activeProjectsGrowth, show: hasProjects, icon: '📦' },
      { lbl: 'Open Tickets', cur: data.stats.totalOpenTickets, rate: null, show: hasTickets, icon: '🎫' },
      { lbl: 'L→Q Rate', cur: `${data.conversionRates.leadToQuote}%`, rate: null, show: hasLeads && hasQuotations, icon: '🔀' },
      { lbl: 'Q→P Rate', cur: `${data.conversionRates.quoteToProject}%`, rate: null, show: hasQuotations && hasProjects, icon: '🔁' },
      { lbl: 'Avg Duration', cur: `${data.conversionRates.avgCompletionTime}d`, rate: null, show: hasProjects, icon: '⏱' },
    ].filter(r => r.show);

    sections.push({
      id: 'fy-comparison',
      component: (
        <Card className='py-4'>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-muted rounded-lg"><GitCompare className="w-4 h-4" /></div>
              <div>
                <CardTitle>FY {selectedFY} at a Glance</CardTitle>
                <CardDescription>vs previous year</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Metric</TableHead>
                  <TableHead className="text-right">Current FY</TableHead>
                  <TableHead className="text-right">YoY Change</TableHead>
                  <TableHead className="text-right">Trend</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row, i) => {
                  const isPos = row.rate && !row.rate.startsWith('-');
                  const isNeg = row.rate?.startsWith('-');
                  return (
                    <TableRow key={i}>
                      <TableCell><div className="flex items-center gap-2"><span className="text-base">{row.icon}</span><span className="font-semibold">{row.lbl}</span></div></TableCell>
                      <TableCell className="text-right font-bold tabular-nums">{row.cur}</TableCell>
                      <TableCell className="text-right">
                        {row.rate ? (
                          <Badge variant={isPos ? "default" : isNeg ? "destructive" : "outline"} className="gap-1">
                            {isPos ? <ArrowUpRight className="w-3 h-3" /> : isNeg ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}{row.rate}
                          </Badge>
                        ) : <span className="text-muted-foreground">—</span>}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-end gap-0.5 h-5">
                          {[0.4, 0.55, 0.45, 0.75, isPos ? 1 : 0.3].map((h, j) => (
                            <div key={j} className="w-1 rounded-sm bg-muted-foreground/30" style={{ height: `${h * 100}%`, backgroundColor: isPos ? '#10b981' : isNeg ? '#ef4444' : '#e2e8f0' }} />
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )
    });
  }

  // Project Status Board
  if (hasProjects && data.projectPhaseDist?.length > 0) {
    const total = data.projectPhaseDist.reduce((s: number, p: any) => s + p.value, 0);
    sections.push({
      id: 'project-board',
      component: (
        <Card className="py-4">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-muted rounded-lg"><Layers className="w-4 h-4" /></div>
              <div>
                <CardTitle>Project Status Board</CardTitle>
                <CardDescription>{total} total · {data.projectPhaseDist.length} phases</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[...data.projectPhaseDist].sort((a: any, b: any) => b.value - a.value).map((phase: any, i: number) => {
              const color = PHASE_COLORS[phase.name] || CHART_COLORS[i % CHART_COLORS.length];
              const pct = Math.round((phase.value / total) * 100);
              return (
                <div key={i} className="border rounded-lg p-3" style={{ borderLeftColor: color, borderLeftWidth: '4px' }}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-sm">{phase.name}</span>
                    <Badge style={{ backgroundColor: color }} className="text-white">{phase.value}</Badge>
                  </div>
                  <Progress value={pct} className="h-1" />
                  <p className="text-xs text-muted-foreground mt-1">{pct}% of pipeline</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )
    });
  }

  // Charts Grid (Lead Funnel, Project Priority, Ticket Load)
  const chartSlots = [
    hasLeads ? 'leadFunnel' : null,
    hasProjects ? 'projPriority' : null,
    hasTickets ? 'ticketLoad' : null,
  ].filter(Boolean);

  if (chartSlots.length > 0) {
    sections.push({
      id: 'charts',
      component: (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {chartSlots.includes('leadFunnel') && (
            <Card className="py-4">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-muted rounded-lg"><PieChartIcon className="w-4 h-4" /></div>
                  <CardTitle>Lead Funnel</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="h-80 p-2">
                <LeadFunnelChart data={data.leadStatusDist} STATUS_COLORS={STATUS_COLORS} />
              </CardContent>
              <div className="flex flex-wrap justify-center gap-3 p-3 border-t">
                {data.leadStatusDist.map((e: any, i: number) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[e.name] || '#94a3b8' }} />
                    <span className="text-xs font-semibold text-muted-foreground">{e.name}: {e.value}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
          {chartSlots.includes('projPriority') && (
            <Card className="py-4">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-muted rounded-lg"><AlertTriangle className="w-4 h-4" /></div>
                  <CardTitle>Project Priorities</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="h-80 p-2">
                <ProjectPriorityChart data={data.projectPriorityDist} CHART_COLORS={CHART_COLORS} />
              </CardContent>
            </Card>
          )}
          {chartSlots.includes('ticketLoad') && (
            <Card className="py-4">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-muted rounded-lg"><TicketIcon className="w-4 h-4" /></div>
                  <CardTitle>Ticket Priority Load</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="h-80 p-2">
                <TicketLoadChart data={data.ticketPriorityDist} />
              </CardContent>
            </Card>
          )}
        </div>
      )
    });
  }

  // Recent Activity + Upcoming Deadlines
  sections.push({
    id: 'activity-deadlines',
    component: (
      <div className={`grid ${hasProjects ? 'lg:grid-cols-[1fr_360px]' : 'grid-cols-1'} gap-6`}>
        <Card className='py-4'>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-muted rounded-lg"><Activity className="w-4 h-4" /></div>
              <div>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>live feed</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={activitySearch}
                  onChange={e => setActivitySearch(e.target.value)}
                  placeholder="Search activity…"
                  className="pl-9"
                />
                {activitySearch && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6"
                    onClick={() => setActivitySearch('')}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <Tabs value={activityTab} onValueChange={setActivityTab} className="w-auto">
                <TabsList>
                  <TabsTrigger value="All">All</TabsTrigger>
                  <TabsTrigger value="Lead">Lead</TabsTrigger>
                  <TabsTrigger value="Quotation">Quotation</TabsTrigger>
                  <TabsTrigger value="Project">Project</TabsTrigger>
                  <TabsTrigger value="Ticket">Ticket</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <ScrollArea className="h-[22rem]">
              <div className="space-y-2">
                {filteredActivities.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                    <Search className="w-12 h-12 opacity-30" />
                    <p className="text-sm font-medium mt-2">No matching activity</p>
                  </div>
                ) : (
                  filteredActivities.map((act: any, idx: number) => {
                    const goto = () => {
                      if (act.type === 'Project') router.push(`/projects/${act.id}`);
                      else if (act.type === 'Lead') router.push('/leads');
                      else if (act.type === 'Quotation') router.push('/quotations');
                      else router.push('/tickets');
                    };
                    const iconMap: Record<string, React.ReactNode> = {
                      Lead: <Users className="w-5 h-5 text-blue-500" />,
                      Quotation: <FileText className="w-5 h-5 text-amber-500" />,
                      Project: <Briefcase className="w-5 h-5 text-green-500" />,
                      Ticket: <TicketIcon className="w-5 h-5 text-red-500" />,
                    };
                    return (
                      <div
                        key={idx}
                        onClick={goto}
                        className="flex items-center gap-3 p-3 rounded-lg cursor-pointer border border-transparent hover:border-border hover:bg-accent transition"
                      >
                        <div className="w-9 h-9 rounded-lg bg-background border border-border flex items-center justify-center shadow-sm">
                          {iconMap[act.type]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-bold text-foreground truncate">{act.title}</p>
                            <StatusBadge status={act.status} />
                          </div>
                          <p className="text-xs text-muted-foreground">#{act.id} · {act.type}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <span className="text-xs text-muted-foreground">{formatDateDDMMYYYY(act.date)}</span>
                          <ExternalLink className="w-3 h-3 text-muted-foreground/50" />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {hasProjects && (
          <Card className="py-4">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-muted rounded-lg"><ListChecks className="w-4 h-4" /></div>
                <CardTitle>Upcoming Deadlines</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.upcomingDeadlines.length > 0 ? (
                data.upcomingDeadlines.map((p: any, idx: number) => {
                  const isOver = new Date(p.deadline) < new Date();
                  const days = Math.ceil((new Date(p.deadline).getTime() - Date.now()) / 86400000);
                  const urgent = !isOver && days <= 7;
                  return (
                    <div
                      key={idx}
                      className="p-3 rounded-lg border-l-4 bg-muted/50"
                      style={{ borderLeftColor: isOver ? '#ef4444' : urgent ? '#f59e0b' : '#e2e8f0' }}
                    >
                      <h4 className="font-bold text-sm text-foreground truncate">{p.name}</h4>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-xs text-muted-foreground">{p.id}</span>
                        {isOver ? (
                          <Badge variant="destructive" className="gap-1"><TrendingDown className="w-3 h-3" /> Overdue {Math.abs(days)}d</Badge>
                        ) : (
                          <Badge variant={urgent ? "default" : "outline"}>{days}d left</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{formatDateDDMMYYYY(p.deadline)}</p>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                  <CheckCircle2 className="w-12 h-12 opacity-30" />
                  <p className="text-sm font-medium mt-2">All projects on track</p>
                  <p className="text-xs">No upcoming deadlines</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    )
  });

  // ----- Render -----
  return (
    <TooltipProvider>
      <div className="max-w-[220rem] mx-auto">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-start gap-4 mb-6 pb-4 border-b">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Real-time metrics & pipeline overview · {selectedFY === 'all' ? 'All Time' : `FY ${selectedFY}`}
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {/* Domain Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <div className="flex -space-x-1">
                    {filters.slice(0, 4).map((f, i) => (
                      <div key={f} className="w-5 h-5 rounded-full bg-background border-2 border-background shadow-sm flex items-center justify-center z-10" style={{ marginLeft: i > 0 ? '-6px' : '0' }}>
                        {f === 'Leads' && <Users className="w-2.5 h-2.5 text-blue-500" />}
                        {f === 'Quotations' && <FileText className="w-2.5 h-2.5 text-amber-500" />}
                        {f === 'Projects' && <Briefcase className="w-2.5 h-2.5 text-green-500" />}
                        {f === 'Tickets' && <TicketIcon className="w-2.5 h-2.5 text-red-500" />}
                        {f === 'Finance' && <Banknote className="w-2.5 h-2.5 text-purple-500" />}
                      </div>
                    ))}
                  </div>
                  <span>{filters.length === 5 ? 'All Domains' : `${filters.length} active`}</span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Toggle sections</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {[
                  { id: 'Leads', icon: <Users className="w-4 h-4" />, color: '#3b82f6' },
                  { id: 'Quotations', icon: <FileText className="w-4 h-4" />, color: '#f59e0b' },
                  { id: 'Projects', icon: <Briefcase className="w-4 h-4" />, color: '#10b981' },
                  { id: 'Tickets', icon: <TicketIcon className="w-4 h-4" />, color: '#ef4444' },
                  { id: 'Finance', icon: <Banknote className="w-4 h-4" />, color: '#8b5cf6' },
                ].map(f => {
                  const on = filters.includes(f.id);
                  return (
                    <DropdownMenuCheckboxItem
                      key={f.id}
                      checked={on}
                      onCheckedChange={() => {
                        if (f.id === 'Finance' && !on) {
                          setVisibleCards(prev => prev.includes('calendar-strategic') ? prev : [...prev, 'calendar-strategic']);
                        }
                        setFilters(prev => on ? prev.filter(x => x !== f.id) : [...prev, f.id]);
                      }}
                    >
                      <div className="flex items-center gap-2">
                        {f.icon}
                        <span>{f.id}</span>
                      </div>
                    </DropdownMenuCheckboxItem>
                  );
                })}
                <DropdownMenuSeparator />
                <div className="flex gap-2 p-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => setFilters(['Leads', 'Quotations', 'Projects', 'Tickets', 'Finance'])}>All</Button>
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => setFilters([])}>Clear</Button>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Card Visibility Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Layers className="w-4 h-4" />
                  <span>Visibility</span>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Cards Visibility</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {sections.map(s => {
                  const on = visibleCards.includes(s.id);
                  return (
                    <DropdownMenuCheckboxItem
                      key={s.id}
                      checked={on}
                      onCheckedChange={() => setVisibleCards(prev => on ? prev.filter(x => x !== s.id) : [...prev, s.id])}
                    >
                      {s.id.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    </DropdownMenuCheckboxItem>
                  );
                })}
                <DropdownMenuSeparator />
                <div className="flex gap-2 p-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => setVisibleCards(sections.map(s => s.id))}>All</Button>
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => setVisibleCards([])}>Clear</Button>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* FY Selector */}
            <Select value={selectedFY} onValueChange={setSelectedFY}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select FY" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Full Data</SelectItem>
                {Array.from({ length: new Date().getFullYear() - 2023 + (new Date().getMonth() >= 3 ? 1 : 0) }, (_, i) => {
                  const s = new Date().getFullYear() - i + (new Date().getMonth() >= 3 ? 0 : -1);
                  return <SelectItem key={`${s}-${s + 1}`} value={`${s}-${s + 1}`}>FY {s}-{String(s + 1).slice(-2)}</SelectItem>;
                })}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-6">
          {sections.filter(s => visibleCards.includes(s.id)).map(s => (
            <div key={s.id}>{s.component}</div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center gap-2 mt-8 text-xs text-muted-foreground">
          <Info className="w-3 h-3" />
          <span>Data refreshes on page load · FY runs April – March · All values in INR (₹)</span>
        </div>
      </div>
    </TooltipProvider>
  );
};

// Simple skeleton loader with shadcn style
const DashboardSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="flex justify-between">
      <div className="space-y-2">
        <div className="h-8 w-48 bg-muted rounded"></div>
        <div className="h-4 w-64 bg-muted rounded"></div>
      </div>
      <div className="flex gap-3">
        <div className="h-10 w-28 bg-muted rounded"></div>
        <div className="h-10 w-28 bg-muted rounded"></div>
        <div className="h-10 w-32 bg-muted rounded"></div>
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => <div key={i} className="h-48 bg-muted rounded-xl"></div>)}
    </div>
    <div className="h-96 bg-muted rounded-xl"></div>
  </div>
);

export default function Dashboard() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <section className=' mx-auto px-4 py-8'>
        <DashboardContent />
      </section>
    </Suspense>
  );
}