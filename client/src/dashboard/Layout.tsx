import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MobileSidebar, Sidebar } from "./Sidebar";
import { Bell } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Outlet } from "react-router-dom";
import { useAuthStore } from "@/api/store/store";
import { useProfileByAuthIdQuery } from "@/api/services/profile.s";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ProfileEditForm } from "./Profile";

function getInitials(name?: string) {
  if (!name) return "?";

  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0].toUpperCase())
    .slice(0, 2)
    .join("");
}

export default function DashboardLayout() {
  const [dismissed, setDismissed] = useState(false);

  const [collapsed, setCollapsed] = useState(false);

  const user = useAuthStore((state) => state.user);

  const {
    data: profile,
    isSuccess,
  } = useProfileByAuthIdQuery(user?.userId, {
    enabled: Boolean(user?.userId),
  });

 const profileMissing = isSuccess && profile === undefined;

 const showProfileDialog = !!user?.userId && profileMissing && !dismissed;

  const displayName = profile
    ? `${profile.first_name} ${profile.last_name}`
    : (user?.email ?? "User");

  const avatarContent = profile?.avatar_url ? (
    <AvatarImage src={profile.avatar_url} />
  ) : (
    <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
      {getInitials(displayName)}
    </AvatarFallback>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 border-b border-border flex items-center justify-between px-4 md:px-6 shrink-0 bg-background/80 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <MobileSidebar />
            <div id="breadcrumb-portal" />
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right text-xs text-muted-foreground">
              <span className="truncate">{user?.email ?? "Not signed in"}</span>
              <span className="truncate">{user?.userId ?? ""}</span>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 relative text-muted-foreground hover:text-foreground"
            >
              <Bell size={17} />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary" />
            </Button>

            <Avatar className="h-8 w-8 ring-2 ring-primary/20 cursor-pointer">
              {avatarContent}
            </Avatar>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <Dialog
        open={showProfileDialog}
        onOpenChange={(open) => {
          if (!open) {
            setDismissed(true);
          }
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create your profile</DialogTitle>

            <DialogDescription>
              Complete your dashboard profile so the sidebar and topbar can show
              your professional details.
            </DialogDescription>
          </DialogHeader>

          <ProfileEditForm
            authId={user?.userId}
            onCancel={() => setDismissed(true)}
            onSaved={() => setDismissed(true)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
