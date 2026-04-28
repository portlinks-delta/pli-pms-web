"use client"
import * as React from "react";
import {
  ChevronRight,
} from "lucide-react";
import { DEFAULT_NAVIGATION, NavItem, NavSubItem } from "@/constants/navigation";
import { useSidebarStats } from "@/hooks/useSidebarStats";
import { useSession } from "@/providers/SessionProvider";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NavUser } from "./nav-user";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

// DND Kit Imports
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Image from "next/image";

// Navigation types and defaults moved to @/constants/navigation

const STORAGE_KEY = "sidebar-navigation-order";
const SUB_STORAGE_PREFIX = "sidebar-sub-order-";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { open } = useSidebar();
  const pathname = usePathname();
  const session = useSession();
  const sessionData = session?.session;

  const [items, setItems] = React.useState<NavItem[]>(DEFAULT_NAVIGATION);
  const [overrides, setOverrides] = React.useState<any[]>([]);
  const [isMounted, setIsMounted] = React.useState(false);

  // Fetch sidebar stats via dedicated hook
  const { stats: sidebarStats } = useSidebarStats();

  const fetchOverridesList = React.useCallback(async () => {
    try {
      const res = await fetch("/api/label-config");
      if (res.ok) {
        const data = await res.json();
        setOverrides(data.overrides || []);
      }
    } catch (err) {
      console.error("Failed to fetch sidebar overrides", err);
    }
  }, []);

  // Load backend overrides
  React.useEffect(() => {
    fetchOverridesList();

    // Listen for updates from Label Config page
    const handleUpdate = () => fetchOverridesList();
    window.addEventListener("sidebar-update", handleUpdate);
    return () => window.removeEventListener("sidebar-update", handleUpdate);
  }, [sessionData, fetchOverridesList]);

  // Apply order and overrides
  React.useEffect(() => {
    let sortedItems = [...DEFAULT_NAVIGATION];

    // 1. Apply Order from localStorage
    const savedOrder = localStorage.getItem(STORAGE_KEY);
    if (savedOrder) {
      try {
        const orderIds = JSON.parse(savedOrder) as string[];
        const ordered = orderIds
          .map((id) => DEFAULT_NAVIGATION.find((item) => item.id === id))
          .filter(Boolean) as NavItem[];

        const missing = DEFAULT_NAVIGATION.filter(
          (item) => !orderIds.includes(item.id)
        );
        sortedItems = [...ordered, ...missing];
      } catch (e) {
        console.error("Failed to parse saved sidebar order", e);
      }
    }

    // 2. Apply sub-item order from localStorage
    sortedItems = sortedItems.map((item) => {
      if (!item.items || item.items.length === 0) return item;

      const savedSubOrder = localStorage.getItem(SUB_STORAGE_PREFIX + item.id);
      if (savedSubOrder) {
        try {
          const subOrderIds = JSON.parse(savedSubOrder) as string[];
          const orderedSubs = subOrderIds
            .map((id) => item.items!.find((sub) => sub.id === id))
            .filter(Boolean) as NavSubItem[];
          const missingSubs = item.items.filter(
            (sub) => !subOrderIds.includes(sub.id)
          );
          return { ...item, items: [...orderedSubs, ...missingSubs] };
        } catch (e) {
          console.error(`Failed to parse saved sub-order for ${item.id}`, e);
        }
      }
      return item;
    });

    // 3. Apply Naming and Visibility Overrides from backend
    const finalItems = sortedItems
      .map((item) => {
        const itemOverride = overrides.find((o) => o.itemId === item.id && !o.subItemHref);

        // Clone item to avoid modifying the constant
        const newItem = { ...item };
        if (itemOverride?.customName) {
          newItem.name = itemOverride.customName;
        }
        if (itemOverride?.hidden) {
          return null; // Parent is hidden
        }

        // Apply sub-item overrides
        if (newItem.items) {
          newItem.items = newItem.items
            .map((sub) => {
              const subOverride = overrides.find(
                (o) => o.itemId === item.id && o.subItemHref === sub.href
              );
              if (subOverride?.hidden) return null;
              return subOverride?.customName
                ? { ...sub, name: subOverride.customName }
                : sub;
            })
            .filter(Boolean) as NavSubItem[];
        }

        return newItem;
      })
      .filter(Boolean) as NavItem[];

    setItems(finalItems);
    setIsMounted(true);
  }, [overrides]); // Only depends on overrides (DEFAULT_NAVIGATION is static)

  // Save to localStorage when items change (only the order)
  React.useEffect(() => {
    if (isMounted) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.map((i) => i.id)));
    }
  }, [items, isMounted]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Avoid dragging on simple clicks
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }

  // Handler for sub-item reorder
  function handleSubDragEnd(parentId: string, event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setItems((prevItems) => {
      return prevItems.map((item) => {
        if (item.id !== parentId || !item.items) return item;

        const oldIndex = item.items.findIndex((sub) => sub.id === active.id);
        const newIndex = item.items.findIndex((sub) => sub.id === over.id);
        if (oldIndex === -1 || newIndex === -1) return item;

        const newSubs = arrayMove(item.items, oldIndex, newIndex);

        // Persist sub-item order
        localStorage.setItem(
          SUB_STORAGE_PREFIX + parentId,
          JSON.stringify(newSubs.map((s) => s.id))
        );

        return { ...item, items: newSubs };
      });
    });
  }

  if (!isMounted) return null;

  return (
    <>
      <Sidebar {...props}>
        <SidebarHeader>
          <Link
            href="/"
            className={cn(
              "flex items-center gap-1 px-4 border-b",
              !open && "justify-center",
            )}
          >
            <img
              src="/admin/logo-img.png"
              alt="PortLinks India Logo"
              width={48}
              height={48}
              className="rounded-md"
            />
            {open && (
              <span className="font-semibold text-brand-500 text-lg ">
                PortLinks India
              </span>
            )}
          </Link>
        </SidebarHeader>

        <SidebarContent className="px-2">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SidebarMenu>
              <SortableContext
                items={items.map((i) => i.id)}
                strategy={verticalListSortingStrategy}
              >
                {items.map((item) => (
                  <SortableNavItem
                    key={item.id}
                    item={item}
                    pathname={pathname}
                    open={open}
                    onSubDragEnd={handleSubDragEnd}
                    sidebarStats={sidebarStats}
                  />
                ))}
              </SortableContext>
            </SidebarMenu>
          </DndContext>
        </SidebarContent>

        <SidebarFooter>
          <div
            className={cn(
              "flex items-center gap-2 p-2",
              !open && "flex-col gap-3",
            )}
          >
            <ThemeToggle />
            {!sessionData && (
              <Button variant="outline" size="sm" className="w-auto" asChild>
                <Link href="/admin-login">Login</Link>
              </Button>
            )}
          </div>

          {sessionData && <NavUser />}
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
    </>
  );
}

function SortableNavItem({
  item,
  pathname,
  open,
  onSubDragEnd,
  sidebarStats,
}: {
  item: NavItem;
  pathname: string;
  open: boolean;
  onSubDragEnd: (parentId: string, event: DragEndEvent) => void;
  sidebarStats?: any;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 100 : "auto",
  };

  const subSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const Icon = item.icon;
  const hasSubItems = item?.items && item.items.length > 0;
  const isActive = (hasSubItems && item.items?.some(sub => pathname === sub.href)) || pathname === item.href;

  // Compute parent badge count (unchanged)
  let parentCount: number | undefined;
  if (item.id === "projects") {
    parentCount = (sidebarStats?.leads || 0) + (sidebarStats?.quotations || 0) + (sidebarStats?.projectFollowUps || 0) + (sidebarStats?.converted || 0) + (sidebarStats?.inProgress || 0) + (sidebarStats?.uat || 0) + (sidebarStats?.delivered || 0) + (sidebarStats?.cancelled || 0);
  } else if (item.id === "masters") {
    parentCount = sidebarStats?.clients;
  } else if (item.id === "support") {
    parentCount = sidebarStats?.tickets;
  } else if (item.id === "connect-us") {
    parentCount = sidebarStats?.contacts;
  } else if (item.id === "articles") {
    parentCount = (sidebarStats?.news || 0) + (sidebarStats?.blogs || 0);
  } else if (item.id === "subscribers") {
    parentCount = sidebarStats?.subscribers;
  } else if (item.id === "billing") {
    parentCount = sidebarStats?.quotations;
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {hasSubItems ? (
        <Collapsible asChild defaultOpen={isActive} className="group/collapsible">
          <SidebarMenuItem>
            <CollapsibleTrigger asChild>
              <SidebarMenuButton tooltip={item.name}>
                {Icon && <Icon className="h-4 w-4" />}
                <span>{item.name}</span>
                {parentCount !== undefined && !isNaN(parentCount) && parentCount > 0 && (
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-xs">
                    {parentCount}
                  </Badge>
                )}
                <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <DndContext
                sensors={subSensors}
                collisionDetection={closestCenter}
                onDragEnd={(event) => onSubDragEnd(item.id, event)}
              >
                <SortableContext
                  items={item.items!.map((sub) => sub.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => (
                      <SortableSubNavItem
                        key={subItem.id}
                        subItem={subItem}
                        pathname={pathname}
                        sidebarStats={sidebarStats}
                      />
                    ))}
                  </SidebarMenuSub>
                </SortableContext>
              </DndContext>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>
      ) : (
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.href}
            className="px-3"
            tooltip={item.name}
          >
            <Link
              href={item.href || "#"}
              className={cn(
                "flex items-center gap-3 rounded-md w-full",
                pathname === item.href && "bg-sidebar-accent text-sidebar-accent-foreground"
              )}
            >
              {Icon && <Icon className="h-4 w-4" />}
              {open && (
                <div className="flex items-center justify-between w-full">
                  <span>{item.name}</span>
                  {parentCount !== undefined && !isNaN(parentCount) && parentCount > 0 && (
                    <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                      {parentCount}
                    </Badge>
                  )}
                </div>
              )}
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      )}
    </div>
  );
}

function SortableSubNavItem({
  subItem,
  pathname,
  sidebarStats,
}: {
  subItem: NavSubItem;
  pathname: string;
  sidebarStats?: any;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: subItem.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 100 : "auto",
  };

  // Count logic (unchanged)
  let countToDisplay: number | undefined;
  if (subItem.id === "sub-proj-lead") countToDisplay = sidebarStats?.leads;
  else if (subItem.id === "sub-proj-converted") countToDisplay = sidebarStats?.converted;
  else if (subItem.id === "sub-masters-client") countToDisplay = sidebarStats?.clients;
  else if (subItem.id === "sub-proj-quotation" || subItem.id === "sub-billing-quotation") countToDisplay = sidebarStats?.quotations;
  else if (subItem.id === "sub-proj-inprogress") countToDisplay = sidebarStats?.inProgress;
  else if (subItem.id === "sub-proj-initiated") countToDisplay = sidebarStats?.initiated;
  else if (subItem.id === "sub-proj-uat") countToDisplay = sidebarStats?.uat;
  else if (subItem.id === "sub-proj-delivered") countToDisplay = sidebarStats?.delivered;
  else if (subItem.id === "sub-proj-cancelled") countToDisplay = sidebarStats?.cancelled;
  else if (subItem.id === "sub-proj-followup") countToDisplay = sidebarStats?.projectFollowUps;
  else if (subItem.id === "sub-support-tickets") countToDisplay = sidebarStats?.tickets;
  else if (subItem.id === "sub-connect-contactus") countToDisplay = sidebarStats?.contacts;
  else if (subItem.id === "sub-articles-news") countToDisplay = sidebarStats?.news;
  else if (subItem.id === "sub-articles-blogs") countToDisplay = sidebarStats?.blogs;
  else if (subItem.id === "sub-subscribers-newsletter") countToDisplay = sidebarStats?.subscribers;

  const hasSubSubItems = subItem.items && subItem.items.length > 0;
  const isSubActive = hasSubSubItems
    ? subItem.items?.some(i => pathname === i.href)
    : pathname === subItem.href;

  return (
    <SidebarMenuSubItem ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {hasSubSubItems ? (
        <Collapsible defaultOpen={isSubActive} className="group/sub-collapsible">
          <CollapsibleTrigger asChild>
            <SidebarMenuSubButton>
              <span className="truncate">{subItem.name}</span>
              <ChevronRight className="ml-auto h-3 w-3 transition-transform duration-200 group-data-[state=open]/sub-collapsible:rotate-90" />
            </SidebarMenuSubButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub className="ml-4 border-l pl-2">
              {subItem.items?.map((subSubItem) => (
                <SidebarMenuSubItem key={subSubItem.id}>
                  <SidebarMenuSubButton asChild isActive={pathname === subSubItem.href}>
                    <Link href={subSubItem.href} className="flex items-center justify-between w-full">
                      <span className="truncate text-xs">{subSubItem.name}</span>
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </Collapsible>
      ) : (
        <SidebarMenuSubButton asChild isActive={pathname === subItem.href}>
          <Link href={subItem.href} className="flex items-center justify-between w-full">
            <span className="truncate">{subItem.name}</span>
            {countToDisplay !== undefined && !isNaN(countToDisplay) && countToDisplay > 0 && (
              <Badge variant="secondary" className="ml-2 h-4 px-1 text-[10px]">
                {countToDisplay}
              </Badge>
            )}
          </Link>
        </SidebarMenuSubButton>
      )}
    </SidebarMenuSubItem>
  );
}