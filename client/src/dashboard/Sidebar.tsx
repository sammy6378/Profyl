import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FileText,
  Mail,
  Briefcase,
  BarChart2,
  User,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Settings,
  Menu,
  X,
  BrickWall
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/api/store/store";
import { authService } from "@/api/services/auth.s";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/dashboard/r/builder", label: "Builder", icon: BrickWall },
  { to: "/dashboard/resumes", label: "Resumes", icon: FileText },
  { to: "/dashboard/r/cover-letters", label: "Cover Letters", icon: Mail },
  {
    to: "/dashboard/applications",
    label: "Applications",
    icon: Briefcase,
    badge: 3,
  },
  { to: "/dashboard/analytics", label: "Analytics", icon: BarChart2 },
  { to: "/dashboard/profile", label: "Profile", icon: User },
];

function NavItems({
  collapsed,
  onClose,
}: {
  collapsed?: boolean;
  onClose?: () => void;
}) {
  return (
    <TooltipProvider delayDuration={0}>
      <nav className="flex flex-col gap-1 px-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end, badge }) => (
          <Tooltip key={to} disableHoverableContent={!collapsed}>
            <TooltipTrigger asChild>
              <NavLink
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                    "hover:bg-primary/8 hover:text-primary",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground",
                    collapsed && "justify-center px-2",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      className={cn(
                        "shrink-0 transition-colors",
                        isActive
                          ? "text-primary"
                          : "text-muted-foreground group-hover:text-primary",
                      )}
                    />
                    {!collapsed && (
                      <span className="flex-1 truncate">{label}</span>
                    )}
                    {!collapsed && badge && (
                      <Badge
                        variant="blue"
                        className="h-5 min-w-5 rounded-full px-1.5 text-[10px] font-semibold bg-primary/10 text-primary border-0"
                      >
                        {badge}
                      </Badge>
                    )}
                  </>
                )}
              </NavLink>
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right" className="font-medium">
                {label}
                {badge && (
                  <span className="ml-1.5 text-primary">({badge})</span>
                )}
              </TooltipContent>
            )}
          </Tooltip>
        ))}
      </nav>
    </TooltipProvider>
  );
}

export const Sidebar = ({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const {profile } = useCurrentProfile();
  const signout = useAuthStore((state) => state.signout);

  const handleSignOut = async () => {
    if (!user) return;
    try {
      await authService.signout(
        user.userId,
        useAuthStore.getState().tokens?.access_token,
      );
    } finally {
      signout(
        window.location.pathname.startsWith("/dashboard")
          ? window.location.pathname
          : null,
      );
      navigate("/signin", { replace: true });
    }
  };

  const displayName = profile
    ? `${profile.first_name} ${profile.last_name}`
    : (user?.email ?? "Profile");

  const displayEmail = user?.email ?? "Not signed in";

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col h-screen sticky top-0 border-r border-border bg-sidebar transition-all duration-300 ease-in-out shrink-0",
        collapsed ? "w-16" : "w-55",
      )}
    >
      {/* Brand */}
      <div
        className={cn(
          "flex items-center h-16 border-b border-border shrink-0 px-4",
          collapsed ? "justify-center" : "justify-between",
        )}
      >
        {!collapsed && (
          <span className="text-xl font-extrabold tracking-tight text-foreground select-none">
            prof<span className="text-primary">yl</span>
          </span>
        )}
        {collapsed && (
          <span className="text-xl font-extrabold text-primary select-none">
            p
          </span>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </Button>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto py-4 scrollbar-thin">
        <NavItems collapsed={collapsed} />
      </div>

      {/* Bottom user area */}
      <div className="border-t border-border p-3 shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg p-2 text-left text-sm transition-colors hover:bg-muted",
                collapsed && "justify-center",
              )}
            >
              <Avatar className="h-7 w-7 shrink-0 ring-2 ring-primary/20">
                <AvatarImage src={profile?.avatar_url ?? ""} />
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                  {displayName?.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {!collapsed && (
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium text-xs text-foreground">
                    {displayName}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {displayEmail}
                  </p>
                </div>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-48">
            <DropdownMenuItem>
              <Settings size={14} className="mr-2" /> Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleSignOut}
              className="text-destructive focus:text-destructive"
            >
              <LogOut size={14} className="mr-2" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
};

export const MobileSidebar = () => {
  const [open, setOpen] = useState(false);
   const { profile,user } = useCurrentProfile();
    const displayName = profile
      ? `${profile.first_name} ${profile.last_name}`
      : (user?.email ?? "Profile");

    const displayEmail = user?.email ?? "Not signed in";
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden h-9 w-9">
          <Menu size={18} />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-60 p-0 flex flex-col bg-sidebar">
        <div className="flex items-center justify-between h-16 border-b border-border px-4 shrink-0">
          <span className="text-xl font-extrabold tracking-tight">
            prof<span className="text-primary">yl</span>
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setOpen(false)}
          >
            <X size={14} />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          <NavItems onClose={() => setOpen(false)} />
        </div>
        <div className="border-t border-border p-3 shrink-0">
          <div className="flex items-center gap-2.5 rounded-lg p-2">
            <Avatar className="h-7 w-7 shrink-0 ring-2 ring-primary/20">
              <AvatarImage src={profile?.avatar_url ?? ""} />
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                {displayName?.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium text-xs">{displayName}</p>
              <p className="truncate text-[11px] text-muted-foreground">
                {displayEmail}
              </p>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
