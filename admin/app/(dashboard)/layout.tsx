import { AppSidebar } from "@/components/app-sidebar";
import SidebarTriggerClient from "@/components/SidebarTriggerClient";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { getAdminSession } from "@/lib/getAdminSession";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getAdminSession();

  return (
    <>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <SidebarTriggerClient />
          <main className="overflow-hidden">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </>
  );
}
