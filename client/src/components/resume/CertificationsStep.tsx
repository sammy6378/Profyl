import { useForm } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import {
  useCertificationsQuery,
  useCreateCertificationMutation,
  useDeleteCertificationMutation,
  type CreateCertificationPayload,
} from "@/api/services/certs.s";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState, ResumeStepLayout, SavedItem } from "./ResumeStepLayout";
import { formatDate } from "@/utils/date-helpers";

type CertificationFormValues = Omit<CreateCertificationPayload, "profile_id">;

type StepProps = {
  isLast?: boolean;
  onBack: () => void;
  onNext: () => void;
  profileId: string;
};

export function CertificationsStep({ isLast, onBack, onNext, profileId }: StepProps) {
  const { data: certifications = [], isLoading } = useCertificationsQuery(
    { enabled: !!profileId },
    { profileId },
  );
  const createCertification = useCreateCertificationMutation();
  const deleteCertification = useDeleteCertificationMutation();
  const { handleSubmit, register, reset } = useForm<CertificationFormValues>();

  const onSubmit = async (values: CertificationFormValues) => {
    await createCertification.mutateAsync({ ...values, profile_id: profileId });
    reset();
  };

  return (
    <ResumeStepLayout
      title="Certifications"
      description="Finish with licenses, certificates, and credentials that support the role."
      isLast={isLast}
      onBack={onBack}
      onNext={onNext}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-4 md:grid-cols-2"
      >
        <Field label="Title" id="cert-title">
          <Input id="cert-title" {...register("title", { required: true })} />
        </Field>
        <Field label="Issuer" id="cert-issuer">
          <Input id="cert-issuer" {...register("issuer", { required: true })} />
        </Field>
        <Field label="Issue date" id="cert-date">
          <Input
            id="cert-date"
            type="date"
            {...register("issue_date", { required: true })}
          />
        </Field>
        <Field label="Credential URL" id="cert-url">
          <Input
            id="cert-url"
            placeholder="https://..."
            {...register("credential_url", {
              setValueAs: (value) => value?.trim() || undefined,
            })}
          />
        </Field>
        <div className="md:col-span-2">
          <Button type="submit" disabled={createCertification.isPending}>
            <Plus size={14} />
            Add certification
          </Button>
        </div>
      </form>

      <div className="space-y-2">
        {isLoading && <EmptyState>Loading certifications...</EmptyState>}
        {!isLoading && certifications.length === 0 && (
          <EmptyState>No certifications added yet.</EmptyState>
        )}
        {certifications.map((certification) => (
          <SavedItem key={certification.id}>
            <div>
              <p className="font-medium">{certification.title}</p>
              <p className="text-sm text-muted-foreground">
                {certification.issuer}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatDate(certification.issue_date)}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Delete certification"
              onClick={() => deleteCertification.mutate(certification.id)}
            >
              <Trash2 size={14} />
            </Button>
          </SavedItem>
        ))}
      </div>
    </ResumeStepLayout>
  );
}

function Field({
  children,
  id,
  label,
}: {
  children: React.ReactNode;
  id: string;
  label: string;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1 block text-xs text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}
