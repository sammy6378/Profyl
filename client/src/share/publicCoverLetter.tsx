import { useParams } from "react-router-dom";
import { Loader2, Eye, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { usePublicCoverLetterQuery } from "@/api/services/cl.s";
import { useProfileByAuthIdQuery } from "@/api/services/profile.s";
import { LetterPreview } from "@/components/coverletterEditor";
import { useState } from "react";

// function todayFormatted() {
//   return new Date().toLocaleDateString("en-US", {
//     month: "long",
//     day: "numeric",
//     year: "numeric",
//   });
// }

export function PublicCoverLetterView() {
  const { slug } = useParams<{ slug: string }>();
  const [zoom] = useState(72); // Fixed zoom for public view

  const {
    data: publicCoverLetter,
    isLoading: isLoadingLetter,
    error,
  } = usePublicCoverLetterQuery(slug);

  const { data: profile, isLoading: isLoadingProfile } =
    useProfileByAuthIdQuery(publicCoverLetter?.profile_id, {
      enabled: !!publicCoverLetter?.profile_id,
    });

  const isLoading = isLoadingLetter || isLoadingProfile;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-center">
          <Loader2
            size={40}
            className="animate-spin text-primary mx-auto mb-4"
          />
          <p className="text-muted-foreground">Loading cover letter...</p>
        </div>
      </div>
    );
  }

  if (error || !publicCoverLetter) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold mb-2">Cover Letter Not Found</h2>
            <p className="text-muted-foreground">
              The cover letter you're looking for doesn't exist or has been set
              to private.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Transform cover letter data to match LetterPreview props
  const letterForm = {
    title: publicCoverLetter.title,
    company: publicCoverLetter.company || "",
    role: publicCoverLetter.role || "",
    resume_id: publicCoverLetter.resume_id || "",
    content: publicCoverLetter.content || "",
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header info with metadata */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold">
                  {publicCoverLetter.title}
                </h1>
                {(publicCoverLetter.company || publicCoverLetter.role) && (
                  <p className="text-muted-foreground mt-1">
                    {publicCoverLetter.role && `${publicCoverLetter.role} @ `}
                    {publicCoverLetter.company}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <FileText size={14} />
                  <span>Cover Letter</span>
                </div>
                <div className="flex items-center gap-1">
                  <Eye size={14} />
                  <span>Public</span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-primary/5 rounded-md border border-primary/10">
              <p className="text-sm text-primary/80">
                This cover letter is shared publicly by {profile?.first_name}{" "}
                {profile?.last_name}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* The Letter Preview Component */}
        <div className="bg-white shadow-2xl rounded-lg overflow-hidden flex justify-center p-8">
          <LetterPreview profile={profile} form={letterForm} zoom={zoom} />
        </div>
      </div>
    </div>
  );
}
