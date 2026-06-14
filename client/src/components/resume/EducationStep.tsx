import { useForm } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import {
  useCreateEducationMutation,
  useDeleteEducationMutation,
  useEducationQuery,
  type CreateEducationPayload,
} from "@/api/services/education.s";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState, ResumeStepLayout, SavedItem } from "./ResumeStepLayout";
import { formatDate } from "@/utils/date-helpers";

type EducationFormValues = Omit<CreateEducationPayload, "profile_id">;

type StepProps = {
  onBack: () => void;
  onNext: () => void;
  profileId: string;
};

export function EducationStep({ onBack, onNext, profileId }: StepProps) {
  const { data: education = [], isLoading } = useEducationQuery(
    { enabled: !!profileId },
    { profileId },
  );
  const createEducation = useCreateEducationMutation();
  const deleteEducation = useDeleteEducationMutation();
  const { handleSubmit, register, reset } = useForm<EducationFormValues>({
    defaultValues: {
      degree: "",
      end_date: "",
      field_of_study: "",
      institution: "",
      start_date: "",
    },
  });

  const onSubmit = async (values: EducationFormValues) => {
    console.log(values,profileId);
    await createEducation.mutateAsync({
      ...values,
      end_date: values.end_date || null,
      profile_id: profileId,
    });
    reset();
  };

  return (
    <ResumeStepLayout
      title="Education"
      description="Capture degrees, programs, and training that strengthen your resume story."
      onBack={onBack}
      onNext={onNext}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-4 md:grid-cols-2"
      >
        <Field label="Institution" id="education-institution">
          <Input
            id="education-institution"
            {...register("institution", { required: true })}
          />
        </Field>
        <Field label="Degree" id="education-degree">
          <Input
            id="education-degree"
            placeholder="BSc, Diploma, Certificate"
            {...register("degree", { required: true })}
          />
        </Field>
        <Field label="Field of study" id="education-field">
          <Input
            id="education-field"
            {...register("field_of_study", { required: true })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Start date" id="education-start">
            <Input
              id="education-start"
              type="date"
              {...register("start_date", { required: true })}
            />
          </Field>
          <Field label="End date" id="education-end">
            <Input id="education-end" type="date" {...register("end_date")} />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Button type="submit" disabled={createEducation.isPending}>
            <Plus size={14} />
            Add education
          </Button>
        </div>
      </form>

      <div className="space-y-2">
        {isLoading && <EmptyState>Loading education...</EmptyState>}
        {!isLoading && education.length === 0 && (
          <EmptyState>No education added yet.</EmptyState>
        )}
        {education.map((item) => (
          <SavedItem key={item.id}>
            <div>
              <p className="font-medium">{item.institution}</p>
              <p className="text-sm text-muted-foreground">
                {item.degree} in {item.field_of_study}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatDate(item.start_date)} -{" "}
                {item.end_date ? formatDate(item.end_date) : "Present"}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Delete education"
              onClick={() => deleteEducation.mutate(item.id)}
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
