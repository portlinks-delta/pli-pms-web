import {
  LayoutGrid,
  Settings2,
  Briefcase,
  Database,
  UserCog,
  LifeBuoy,
  Newspaper,
  Mail,
  PieChart,
  Receipt,
  Settings,
} from "lucide-react";
import { BsPeople } from "react-icons/bs";

export interface NavSubItem {
  id: string; // Required for DND — matches href
  name: string;
  href: string;
  items?: NavSubItem[];
}

export interface NavItem {
  id: string; // Required for DND
  name: string;
  href?: string;
  icon?: any;
  items?: NavSubItem[];
}

export const DEFAULT_NAVIGATION: NavItem[] = [
  {
    id: "dashboard",
    name: "Dashboard",
    icon: LayoutGrid,
    items: [
      { id: "sub-dashboard-overview", name: "Overview", href: "/" },
      { id: "sub-dashboard-monitor", name: "Monitor", href: "/dashboard/monitor-activity" },
    ],
  },
  {
    id: "projects",
    name: "Projects",
    icon: Briefcase,
    items: [
      { id: "sub-proj-lead", name: "Lead", href: "/dashboard/leads" },
      { id: "sub-proj-quotation", name: "Quotation", href: "/dashboard/quotation" },
      { id: "sub-proj-followup", name: "Follow Up", href: "/dashboard/projects/follow-up" },
      { id: "sub-proj-converted", name: "Converted", href: "/dashboard/projects/converted" },
      { id: "sub-proj-inprogress", name: "In-Progress", href: "/dashboard/projects/in-progress" },
      { id: "sub-proj-uat", name: "UAT", href: "/dashboard/projects/uat" },
      { id: "sub-proj-delivered", name: "Delivered", href: "/dashboard/projects/delivered" },
      { id: "sub-proj-cancelled", name: "Cancelled", href: "/dashboard/cancelled" },
    ],
  },
  {
    id: "masters",
    name: "Masters",
    icon: Database,
    items: [
      { id: "sub-masters-client", name: "Client", href: "/dashboard/client" },
      { id: "sub-masters-services", name: "Services", href: "/dashboard/products" },
      { id: "sub-masters-leadsource", name: "Lead Source", href: "/dashboard/lead-source" },
      { id: "sub-masters-tag", name: "Tag", href: "/dashboard/news-tags-master" },
      { id: "sub-masters-billstatus", name: "Bill Status", href: "/dashboard/bill-status" },
      { id: "sub-masters-paymentterms", name: "Payment Terms", href: "/dashboard/payment-terms" },
      { id: "sub-masters-location", name: "Location", href: "/dashboard/location" }
    ],
  },
  {
    id: "user-management",
    name: "User Management",
    icon: UserCog,
    items: [
      { id: "sub-usermgmt-roles", name: "Roles", href: "/dashboard/roles-master" },
      { id: "sub-usermgmt-users", name: "Users", href: "/dashboard/users" },
    ],
  },
  {
    id: "support",
    name: "Support",
    icon: LifeBuoy,
    items: [
      { id: "sub-support-tickets", name: "Tickets", href: "/dashboard/tickets" },
    ],
  },
  {
    id: "subscribers",
    name: "Subscribers",
    icon: BsPeople,
    items: [
      { id: "sub-subscribers-newsletter", name: "Newsletter", href: "/dashboard/newsletter-subscribers" },
    ],
  },
  {
    id: "articles",
    name: "Articles",
    icon: Newspaper,
    items: [
      { id: "sub-articles-news", name: "News", href: "/dashboard/news-master" },
      { id: "sub-articles-blogs", name: "Blogs", href: "/dashboard/blog-master" },
    ],
  },
  {
    id: "connect-us",
    name: "Connect Us",
    icon: Mail,
    items: [
      { id: "sub-connect-contactus", name: "Contact Us", href: "/dashboard/contacts" },
      { id: "sub-connect-inquiry", name: "Inquiry Forms", href: "/dashboard/connect-us/inquiry-forms" },
      { id: "sub-connect-investor", name: "Investor Inquiry", href: "/dashboard/connect-us/investor-inquiry" },
    ],
  },
  {
    id: "careers",
    name: "Careers",
    icon: Briefcase,
    items: [
      { id: "sub-careers-jobs", name: "Jobs", href: "/dashboard/careers/jobs" },
    ],
  },
  {
    id: "reports",
    name: "Reports",
    icon: PieChart,
    items: [
      { id: "sub-reports-project", name: "Project Reports", href: "/dashboard/reports/project-reports" },
      { id: "sub-reports-billing", name: "Billing", href: "/dashboard/reports/billing" },
    ],
  },
  {
    id: "billing",
    name: "Billing",
    icon: Receipt,
    items: [
      { id: "sub-billing-ar", name: "Account Receivable", href: "/dashboard/billing/account-receivable" },
      { id: "sub-billing-quotation", name: "Quotation", href: "/dashboard/quotation" },
      { id: "sub-billing-proforma", name: "Proforma Invoice", href: "/dashboard/billing/proforma-invoice" },
      { id: "sub-billing-invoice", name: "Invoice", href: "/dashboard/billing/invoice" },
      { id: "sub-billing-reminder", name: "Payment Reminder", href: "/dashboard/billing/payment-reminder" },
      { id: "sub-billing-received", name: "Payment Received", href: "/dashboard/billing/payment-received" },
      { id: "sub-billing-tax", name: "Tax", href: "/dashboard/billing/tax" },
    ],
  },
  {
    id: "configuration",
    name: "Configuration",
    icon: Settings,
    items: [
      { id: "sub-config-currency", name: "Currency", href: "/dashboard/configuration/currency" },
      { id: "sub-config-label", name: "Label", href: "/dashboard/configuration/label-config" },
      { id: "sub-config-letterhead", name: "Letterhead", href: "/dashboard/configuration/letterhead-config" },
      { id: "sub-config-other", name: "Other", href: "/dashboard/configuration/other-config" },
      { id: "sub-config-invoice", name: "Invoice", href: "/dashboard/configuration/invoice" },
      { id: "sub-con", name: "Notification", href: "/dashboard/configuration/notifications/notification" },
    ],
  },
];
