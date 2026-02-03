import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUnreadCount } from "@/hooks/useMessages";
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
  SidebarMenuBadge,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  FolderOpen,
  FileQuestion,
  MessageSquare,
  MessagesSquare,
  Bell,
  Activity,
  FileText,
  BarChart3,
  Settings,
  Users,
  CloudUpload,
  LogOut,
  ChevronUp,
  Stethoscope,
  GraduationCap,
} from "lucide-react";

const mainNavItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    roles: ["faculty", "training_officer", "resident"],
  },
  {
    title: "Case Library",
    href: "/cases",
    icon: FolderOpen,
    roles: ["faculty", "training_officer", "resident"],
  },
  {
    title: "Quizzes",
    href: "/quizzes",
    icon: FileQuestion,
    roles: ["faculty", "training_officer", "resident"],
  },
  {
    title: "Activity",
    href: "/activity",
    icon: Activity,
    roles: ["faculty", "training_officer", "resident"],
  },
  {
    title: "Messages",
    href: "/messages",
    icon: MessageSquare,
    roles: ["faculty", "training_officer", "resident"],
  },
  {
    title: "Forums",
    href: "/forums",
    icon: MessagesSquare,
    roles: ["faculty", "training_officer", "resident"],
  },
  {
    title: "Notifications",
    href: "/notifications",
    icon: Bell,
    roles: ["faculty", "training_officer", "resident"],
  },
  {
    title: "My Library",
    href: "/library",
    icon: FileText,
    roles: ["faculty", "training_officer", "resident"],
  },
];

const supervisorNavItems = [
  {
    title: "Progress Tracking",
    href: "/progress",
    icon: BarChart3,
    roles: ["faculty", "training_officer"],
  },
];

const adminNavItems = [
  {
    title: "User Management",
    href: "/admin/users",
    icon: Users,
    roles: ["faculty"],
  },
  {
    title: "Backup Center",
    href: "/admin/backup",
    icon: CloudUpload,
    roles: ["faculty"],
  },
  {
    title: "Settings",
    href: "/admin/settings",
    icon: Settings,
    roles: ["faculty"],
  },
];

export function AppSidebar() {
  const { user, profile, role, signOut, isFaculty, canModerate } = useAuth();
  const location = useLocation();
  const { data: unreadCount } = useUnreadCount();

  const getInitials = (name: string | null | undefined) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleBadgeClass = () => {
    switch (role) {
      case "faculty":
        return "badge-faculty";
      case "training_officer":
        return "badge-training-officer";
      case "resident":
        return "badge-resident";
      default:
        return "";
    }
  };

  const getRoleLabel = () => {
    switch (role) {
      case "faculty":
        return "Faculty";
      case "training_officer":
        return "Training Officer";
      case "resident":
        return "Resident";
      default:
        return "User";
    }
  };

  const filterNavItems = (items: typeof mainNavItems) => {
    return items.filter((item) => role && item.roles.includes(role));
  };

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Stethoscope className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">RadLearn</span>
                  <span className="truncate text-xs text-sidebar-foreground/70">
                    Radiology Education
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filterNavItems(mainNavItems).map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={location.pathname === item.href || location.pathname.startsWith(item.href + "/")}
                  >
                    <Link to={item.href}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                  {item.href === "/messages" && unreadCount && unreadCount > 0 && (
                    <SidebarMenuBadge className="bg-destructive text-destructive-foreground">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Supervisor Section */}
        {canModerate && (
          <SidebarGroup>
            <SidebarGroupLabel>Supervision</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filterNavItems(supervisorNavItems).map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname === item.href}
                    >
                      <Link to={item.href}>
                        <item.icon className="size-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Admin Section */}
        {isFaculty && (
          <SidebarGroup>
            <SidebarGroupLabel>Administration</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filterNavItems(adminNavItems).map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname === item.href}
                    >
                      <Link to={item.href}>
                        <item.icon className="size-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={profile?.avatar_url || undefined} />
                    <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs">
                      {getInitials(profile?.display_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">
                      {profile?.display_name || user?.email}
                    </span>
                    <Badge variant="outline" className={`${getRoleBadgeClass()} text-xs w-fit mt-0.5`}>
                      {getRoleLabel()}
                    </Badge>
                  </div>
                  <ChevronUp className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                side="bottom"
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={profile?.avatar_url || undefined} />
                      <AvatarFallback>
                        {getInitials(profile?.display_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">
                        {profile?.display_name || "User"}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {user?.email}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/profile" className="cursor-pointer">
                    <GraduationCap className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut} className="text-destructive cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
