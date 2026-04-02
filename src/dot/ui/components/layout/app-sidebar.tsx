import { Link, useMatchRoute } from "@tanstack/react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/apx/logo";
import { ModeToggle } from "@/components/apx/mode-toggle";
import {
  LayoutDashboard,
  FolderKanban,
  DollarSign,
  Building2,
  Car,
  CalendarRange,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", to: "/dashboard" as const, icon: LayoutDashboard },
  { label: "Projects", to: "/projects" as const, icon: FolderKanban },
  { label: "Financials", to: "/financials" as const, icon: DollarSign },
  { label: "Assets", to: "/assets" as const, icon: Building2 },
  { label: "Traffic", to: "/traffic" as const, icon: Car },
  { label: "Planning", to: "/planning" as const, icon: CalendarRange },
];

export function AppSidebar() {
  const matchRoute = useMatchRoute();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-3">
        <Logo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Modules</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton
                    asChild
                    isActive={!!matchRoute({ to: item.to, fuzzy: true })}
                  >
                    <Link to={item.to}>
                      <item.icon className="size-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-3">
        <ModeToggle />
      </SidebarFooter>
    </Sidebar>
  );
}
