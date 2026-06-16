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
  BrickWall,
  Crown,
  Sparkles,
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
import { useSubscriptionDashboardQuery, type SubscriptionDashboard } from "@/api/services/subscription.s";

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

// New component for subscription plan display
function SubscriptionPlanDisplay({
  collapsed,
  subscription
}: {
  collapsed: boolean;
  subscription: SubscriptionDashboard | undefined;
}) {
  const navigate = useNavigate();

  const handleUpgrade = () => {
    navigate("/dashboard/user/billing");
  };

  const plan = subscription?.plan || "FREE";
  const isFree = plan === "FREE";
  const planColor = isFree ? "text-muted-foreground" : "text-amber-500";
  const planIcon = isFree ? null : (
    <Crown size={14} className="text-amber-500" />
  );

  return (
    <div
      className={cn(
        "border-t border-border pt-3 mt-1 px-3",
        collapsed ? "flex justify-center" : "",
      )}
    >
      {collapsed ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={handleUpgrade}
                className="flex items-center justify-center w-full p-2 rounded-lg hover:bg-muted transition-colors"
              >
                {isFree ? (
                  <Sparkles size={16} className="text-primary" />
                ) : (
                  <Crown size={16} className="text-amber-500" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {isFree ? "Upgrade Plan" : `${plan} Plan`}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {planIcon}
              <span className={cn("text-xs font-medium", planColor)}>
                {plan} Plan
              </span>
            </div>
            {isFree && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleUpgrade}
                className="h-6 px-2 text-[10px] font-medium text-primary hover:text-primary hover:bg-primary/10"
              >
                <Sparkles size={12} className="mr-1" />
                Upgrade
              </Button>
            )}
          </div>

          {/* Optional: Show usage or expiry info */}
          {!isFree && subscription?.expires_at && (
            <p className="text-[10px] text-muted-foreground">
              Expires: {new Date(subscription.expires_at).toLocaleDateString()}
            </p>
          )}

          {isFree && (
            <p className="text-[10px] text-muted-foreground">
              Upgrade to unlock all features
            </p>
          )}
        </div>
      )}
    </div>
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
  const { profile } = useCurrentProfile();
  const { data: subscription } = useSubscriptionDashboardQuery();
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

      {/* Subscription Plan - New section */}
      <SubscriptionPlanDisplay
        collapsed={collapsed}
        subscription={subscription}
      />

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
  const { profile, user } = useCurrentProfile();
  const { data: subscription, isLoading } = useSubscriptionDashboardQuery();

  const displayName = profile
    ? `${profile.first_name} ${profile.last_name}`
    : (user?.email ?? "Profile");

  const displayEmail = user?.email ?? "Not signed in";

  const navigate = useNavigate();

  const handleUpgrade = () => {
    navigate("/dashboard/pricing");
    setOpen(false);
  };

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

        {/* Mobile subscription plan */}
        <div className="border-t border-border p-3 shrink-0">
          {!isLoading && subscription && (
            <div className="mb-3 p-2 rounded-lg bg-muted/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {subscription.plan !== "FREE" ? (
                    <Crown size={14} className="text-amber-500" />
                  ) : (
                    <Sparkles size={14} className="text-primary" />
                  )}
                  <span className="text-xs font-medium">
                    {subscription.plan} Plan
                  </span>
                </div>
                {subscription.plan === "FREE" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleUpgrade}
                    className="h-6 px-2 text-[10px] font-medium text-primary hover:text-primary hover:bg-primary/10"
                  >
                    <Sparkles size={12} className="mr-1" />
                    Upgrade
                  </Button>
                )}
              </div>
              {subscription.plan === "FREE" && (
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Upgrade to unlock all features
                </p>
              )}
            </div>
          )}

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