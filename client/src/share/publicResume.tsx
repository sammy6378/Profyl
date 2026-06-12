import { useParams } from "react-router-dom";
import { Loader2, Eye, MapPin, Lock, Mail, AlertCircle } from "lucide-react";
import { A4Resume } from "@/components/Editor/A4Resume";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  usePublicResumeQuery,
  useResumeProfileQuery,
  type Resume,
} from "@/api/services/resume.s";
import { useExperienceQuery } from "@/api/services/experience.s";
import { useEducationQuery } from "@/api/services/education.s";
import { useProjectsQuery } from "@/api/services/projects.s";
import { useCertificationsQuery } from "@/api/services/certs.s";
import { useProfileSkillsWithDetails } from "@/api/services/skills.s";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AlertDialogDescription } from "@/components/ui/alert-dialog";
import type { Profile } from "@/api/services/profile.s";
import { Alert } from "@/components/ui/alert";



function AccessDeniedPage({ resume, profile }: { resume: Resume; profile?: Profile }) {
  const [requestSent, setRequestSent] = useState(false);

  const handleRequestAccess = async () => {
    // Implement access request logic
    setRequestSent(true);
    toast.success("Access request sent!");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
              <Eye className="w-10 h-10 text-gray-400" />
            </div>
          </div>
          <CardTitle className="text-2xl">Access Restricted</CardTitle>
          <CardDescription>
            You don't have permission to view this resume
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Resume:</span>
              <span className="font-medium">{resume?.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Owner:</span>
              <span className="font-medium">
                {profile?.first_name} {profile?.last_name}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Status:</span>
              <span className="inline-flex items-center gap-1 text-amber-600">
                <Lock size={12} />
                Private
              </span>
            </div>
          </div>

          {!requestSent ? (
            <Button onClick={handleRequestAccess} className="w-full gap-2">
              <Mail size={16} />
              Request Access
            </Button>
          ) : (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDialogDescription>
                Access request sent! The owner will review your request and
                contact you if approved.
              </AlertDialogDescription>
            </Alert>
          )}
        </CardContent>

        <CardFooter className="flex justify-center border-t pt-6">
          <p className="text-xs text-muted-foreground text-center">
            Need help? Contact support@profyl.com
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}

export function PublicResumeView() {
  const { slug } = useParams<{ slug: string }>();

  const {
    data: publicResume,
    isLoading: isLoadingResume,
    error,
  } = usePublicResumeQuery(slug);

  const { data: profile, isLoading: isLoadingProfile } = useResumeProfileQuery(
    publicResume?.id,
    {
      enabled: !!publicResume?.id,
    },
  );

  const { data: experiences = [] } = useExperienceQuery(
    { profileId: profile?.id },
    { enabled: !!profile?.id },
  );

  const { data: education = [] } = useEducationQuery(
    { profileId: profile?.id },
    { enabled: !!profile?.id },
  );

  const { data: projects = [] } = useProjectsQuery(
    { profileId: profile?.id },
    { enabled: !!profile?.id },
  );

  const { data: certifications = [] } = useCertificationsQuery(
    { profileId: profile?.id },
    { enabled: !!profile?.id },
  );

  const { groupedByCategory } = useProfileSkillsWithDetails(profile?.id);

  const isLoading = isLoadingResume || isLoadingProfile;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-center">
          <Loader2
            size={40}
            className="animate-spin text-primary mx-auto mb-4"
          />
          <p className="text-muted-foreground">Loading resume...</p>
        </div>
      </div>
    );
  }

  if(publicResume?.visibility === "PRIVATE"){
    return <AccessDeniedPage profile={profile} resume={publicResume} />
  }

  if (error || !publicResume) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold mb-2">Resume Not Found</h2>
            <p className="text-muted-foreground">
              The resume you're looking for doesn't exist or has been set to
              private.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Transform resume data to match A4Props format
  const resumeProps = {
    profile: profile || null,
    form: {
      name: publicResume.name,
      slug: publicResume.slug,
      headline: publicResume.headline || "",
      summary_override: publicResume.summary_override || "",
      visibility: publicResume.visibility,
    },
    experience: experiences,
    education: education,
    skillsByCategory: groupedByCategory || {},
    projects: projects,
    certifications: certifications,
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header info with metadata */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold">{publicResume.name}</h1>
                {publicResume.headline && (
                  <p className="text-muted-foreground mt-1">
                    {publicResume.headline}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                {profile?.location && (
                  <div className="flex items-center gap-1">
                    <MapPin size={14} />
                    <span>{profile.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Eye size={14} />
                  <span>Public Resume</span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-primary/5 rounded-md border border-primary/10">
              <p className="text-sm text-primary/80">
                This resume is shared publicly by {profile?.first_name}{" "}
                {profile?.last_name}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* The A4 Resume Component */}
        <div className="bg-white shadow-2xl rounded-lg overflow-hidden">
          <A4Resume {...resumeProps} />
        </div>
      </div>
    </div>
  );
}
