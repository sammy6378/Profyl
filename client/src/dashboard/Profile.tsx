import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  useCreateProfileMutation,
  useProfileByAuthIdQuery,
  useProfileQuery,
  useUpdateProfileMutation,
  type CreateProfilePayload,
} from "@/api/services/profile.s";
import { useAuthStore } from "@/api/store/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  User,
  MapPin,
  Phone,
  Link2,
  Edit3,
  Save,
  X,
  Globe,
  CheckCircle2,
} from "lucide-react";
import { FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
// ── Helpers ──────────────────────────────────────────────────────────────────
function getInitials(first?: string, last?: string) {
  return `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "?";
}

const SOCIAL_ICONS: Record<string, React.ElementType> = {
  github: FaGithub,
  linkedin: FaLinkedin,
  twitter: FaTwitter,
  website: Globe,
};

// ── Sub-components ────────────────────────────────────────────────────────────

function ProfileSkeleton() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 p-6 md:p-8">
      <Skeleton className="h-8 w-40" />
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-5">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        </CardContent>
      </Card>
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardHeader>
            <Skeleton className="h-5 w-28" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function SocialLinks({
  links,
}: {
  links: Record<string, string> | null | undefined;
}) {
  if (!links || Object.keys(links).length === 0) {
    return (
      <p className="text-sm text-muted-foreground italic">
        No social links added.
      </p>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(links).map(([key, url]) => {
        const Icon = SOCIAL_ICONS[key.toLowerCase()] ?? Link2;
        return (
          <a
            key={key}
            href={url as string}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium"
          >
            <Icon size={14} />
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </a>
        );
      })}
    </div>
  );
}

// ── Edit form ─────────────────────────────────────────────────────────────────
type FormValues = {
  first_name: string;
  last_name: string;
  title: string;
  phone: string;
  location: string;
  bio: string;
  avatar_url: string;
  github: string;
  linkedin: string;
  twitter: string;
  website: string;
};

type ProfileEditFormProps = {
  profile?: ReturnType<typeof useProfileQuery>["data"];
  authId?: string;
  onCancel: () => void;
  onSaved: () => void;
};

export function ProfileEditForm({
  profile,
  authId,
  onCancel,
  onSaved,
}: ProfileEditFormProps) {
  const isNew = !profile;
  const socials = (profile?.social_links ?? {}) as Record<string, string>;
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      first_name: profile?.first_name ?? "",
      last_name: profile?.last_name ?? "",
      title: profile?.title ?? "",
      phone: profile?.phone ?? "",
      location: profile?.location ?? "",
      bio: profile?.bio ?? "",
      avatar_url: profile?.avatar_url ?? "",
      github: socials.github ?? "",
      linkedin: socials.linkedin ?? "",
      twitter: socials.twitter ?? "",
      website: socials.website ?? "",
    },
  });

  const createMutation = useCreateProfileMutation();
  const updateMutation = useUpdateProfileMutation();

  const onSubmit = async (values: FormValues) => {
    // Build social_links object
    const social_links: Record<string, string> = {};
    if (values.github?.trim()) social_links.github = values.github.trim();
    if (values.linkedin?.trim()) social_links.linkedin = values.linkedin.trim();
    if (values.twitter?.trim()) social_links.twitter = values.twitter.trim();
    if (values.website?.trim()) social_links.website = values.website.trim();

    // Build payload with only defined values
    const payload: any = {
      first_name: values.first_name,
      last_name: values.last_name,
      title: values.title,
      phone: values.phone,
      location: values.location
    };

    // Only add optional fields if they have values
    if (values.bio?.trim()) payload.bio = values.bio.trim();
    if (values.avatar_url?.trim())
      payload.avatar_url = values.avatar_url.trim();

    // Add social_links if there are any
    if (Object.keys(social_links).length > 0) {
      payload.social_links = social_links;
    }

    try {
      if (isNew) {
        if (!authId)
          throw new Error("Authentication required to create profile.");
        await createMutation.mutateAsync({
          ...payload,
          auth_id: authId,
        } as CreateProfilePayload);
      } else {
        await updateMutation.mutateAsync({ id: profile.id, payload });
      }
       toast({
         description: "Profile saved successfully",
         variant: "success",
       });
      onSaved();
    } catch (error) {
      console.error("Save error:", error);
      toast({
        description: "Failed to save profile. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* ── Identity ── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold tracking-wide uppercase text-muted-foreground flex items-center gap-2">
            <User size={14} /> Identity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Avatar URL */}
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 ring-2 ring-primary/20">
              <AvatarImage src={profile?.avatar_url} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">
                {getInitials(profile?.first_name, profile?.last_name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <Label
                htmlFor="avatar_url"
                className="text-xs text-muted-foreground mb-1 block"
              >
                Avatar URL
              </Label>
              <Input
                id="avatar_url"
                placeholder="https://..."
                {...register("avatar_url")}
                className="h-8 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label
                htmlFor="first_name"
                className="text-xs text-muted-foreground mb-1 block"
              >
                First name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="first_name"
                {...register("first_name", { required: "Required" })}
                className={cn(
                  "h-9 text-sm",
                  errors.first_name && "border-destructive",
                )}
              />
              {errors.first_name && (
                <p className="text-xs text-destructive mt-1">
                  {errors.first_name.message}
                </p>
              )}
            </div>
            <div>
              <Label
                htmlFor="last_name"
                className="text-xs text-muted-foreground mb-1 block"
              >
                Last name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="last_name"
                {...register("last_name", { required: "Required" })}
                className={cn(
                  "h-9 text-sm",
                  errors.last_name && "border-destructive",
                )}
              />
              {errors.last_name && (
                <p className="text-xs text-destructive mt-1">
                  {errors.last_name.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <Label
              htmlFor="title"
              className="text-xs text-muted-foreground mb-1 block"
            >
              Professional title<span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="e.g. Senior Frontend Engineer"
              {...register("title")}
              className="h-9 text-sm"
            />
          </div>

          <div>
            <Label
              htmlFor="bio"
              className="text-xs text-muted-foreground mb-1 block"
            >
              Bio
            </Label>
            <Textarea
              id="bio"
              placeholder="Write a short bio about yourself..."
              rows={4}
              {...register("bio")}
              className="text-sm resize-none"
            />
          </div>
        </CardContent>
      </Card>

      {/* ── Contact ── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold tracking-wide uppercase text-muted-foreground flex items-center gap-2">
            <Phone size={14} /> Contact
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <div>
            <Label
              htmlFor="phone"
              className="text-xs text-muted-foreground mb-1 block"
            >
              Phone<span className="text-destructive">*</span>
            </Label>
            <Input
              id="phone"
              placeholder="+254 7..."
              {...register("phone")}
              className="h-9 text-sm"
            />
          </div>
          <div>
            <Label
              htmlFor="location"
              className="text-xs text-muted-foreground mb-1 block"
            >
              Location<span className="text-destructive">*</span>
            </Label>
            <Input
              id="location"
              placeholder="Nairobi, KE"
              {...register("location")}
              className="h-9 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* ── Social links ── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold tracking-wide uppercase text-muted-foreground flex items-center gap-2">
            <Link2 size={14} /> Social links
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            {
              key: "github",
              icon: FaGithub,
              placeholder: "https://github.com/username",
            },
            {
              key: "linkedin",
              icon: FaLinkedin,
              placeholder: "https://linkedin.com/in/username",
            },
            {
              key: "twitter",
              icon: FaTwitter,
              placeholder: "https://twitter.com/username",
            },
            {
              key: "website",
              icon: Globe,
              placeholder: "https://yoursite.com",
            },
          ].map(({ key, icon: Icon, placeholder }) => (
            <div key={key} className="flex items-center gap-2">
              <div className="h-9 w-9 flex items-center justify-center rounded-md bg-muted text-muted-foreground shrink-0">
                <Icon size={15} />
              </div>
              <Input
                placeholder={placeholder}
                {...register(key as keyof FormValues)}
                className="h-9 text-sm flex-1"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* ── Actions ── */}
      <div className="flex items-center justify-end gap-3 pt-2 pb-8">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          <X size={14} className="mr-1.5" /> Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={updateMutation.isPending || !isDirty}
          className="min-w-27.5"
        >
          {updateMutation.isPending ? (
            <span className="flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Saving…
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <Save size={14} /> Save changes
            </span>
          )}
        </Button>
      </div>
    </form>
  );
}

// ── View mode ─────────────────────────────────────────────────────────────────
function ProfileView({
  profile,
}: {
  profile: NonNullable<ReturnType<typeof useProfileQuery>["data"]>;
}) {
  const socials = (profile.social_links ?? {}) as Record<string, string>;

  return (
    <div className="space-y-5">
      {/* Hero card */}
      <Card className="overflow-hidden py-0">
        {/* Decorative header strip */}
        <div className="h-20 bg-linear-to-r from-primary/20 via-primary/10 to-accent/20 relative">
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--primary)/0.3) 1px, transparent 0)`,
              backgroundSize: "20px 20px",
            }}
          />
        </div>
        <CardContent className="pt-0 -mt-10 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <Avatar className="h-20 w-20 ring-4 ring-background shadow-lg">
              <AvatarImage src={profile.avatar_url} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold text-2xl">
                {getInitials(profile.first_name, profile.last_name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 pb-1">
              <h2 className="text-xl font-bold tracking-tight">
                {profile.first_name} {profile.last_name}
              </h2>
              {profile.title && (
                <p className="text-sm text-muted-foreground font-medium">
                  {profile.title}
                </p>
              )}
              <div className="flex flex-wrap gap-3 mt-2">
                {profile.location && (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin size={12} /> {profile.location}
                  </span>
                )}
                {profile.phone && (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Phone size={12} /> {profile.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bio */}
      {profile.bio && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              About
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-foreground/80">
              {profile.bio}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Social links */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Link2 size={12} /> Social & Links
          </CardTitle>
        </CardHeader>
        <CardContent>
          <SocialLinks links={socials} />
        </CardContent>
      </Card>

      {/* Profile completeness */}
      <Card className="border-dashed">
        <CardContent className="pt-5 pb-5">
          <div className="flex items-start gap-3">
            <CheckCircle2
              size={18}
              className="text-accent-foreground shrink-0 mt-0.5"
            />
            <div>
              <p className="text-sm font-medium mb-1">Profile completeness</p>
              <p className="text-xs text-muted-foreground">
                A complete profile helps generate better resumes. Add your
                experience, skills, education and certifications from the
                sidebar.
              </p>
              <div className="mt-3 flex gap-2 flex-wrap">
                {[
                  { label: "Experience", done: false },
                  { label: "Skills", done: false },
                  { label: "Education", done: false },
                  { label: "Certifications", done: false },
                ].map(({ label, done }) => (
                  <Badge
                    key={label}
                    variant={done ? "default" : "outline"}
                    className={cn(
                      "text-xs gap-1",
                      !done && "text-muted-foreground border-dashed",
                    )}
                  >
                    {done && <CheckCircle2 size={10} />}
                    {label}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const [editing, setEditing] = useState(false);
  const user = useAuthStore((state) => state.user);
  const {
    data: profile,
    isLoading,
    isError,
    error,
  } = useProfileByAuthIdQuery(user?.userId, {
    enabled: Boolean(user?.userId),
  });

  const showForm = editing || profile === null;

  if (isLoading) return <ProfileSkeleton />;

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto p-8">
        <Card className="border-destructive/30">
          <CardContent className="pt-8 pb-8 text-center">
            <p className="text-sm text-muted-foreground">
              You must sign in to view your profile.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-3xl mx-auto p-8">
        <Card className="border-destructive/30">
          <CardContent className="pt-8 pb-8 text-center">
            <p className="text-sm text-muted-foreground">
              Unable to load profile. {String(error)}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => window.location.reload()}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-8">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Your master professional identity — shared across all resumes.
          </p>
        </div>
        {!editing && profile && (
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
            <Edit3 size={14} className="mr-1.5" /> Edit
          </Button>
        )}
      </div>

      <Separator className="mb-6" />

      {showForm ? (
        <ProfileEditForm
          profile={profile ?? undefined}
          authId={user.userId}
          onCancel={() => setEditing(false)}
          onSaved={() => setEditing(false)}
        />
      ) : (
        profile && <ProfileView profile={profile} />
      )}
    </div>
  );
}
