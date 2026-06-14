import { useForm } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import {
  useCreateExperienceMutation,
  useDeleteExperienceMutation,
  useExperienceQuery,
  type CreateExperiencePayload,
} from "@/api/services/experience.s";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, ResumeStepLayout, SavedItem } from "./ResumeStepLayout";
import { formatDate } from "@/utils/date-helpers";

type ExperienceFormValues = Omit<CreateExperiencePayload, "profile_id">;

type StepProps = {
  onBack: () => void;
  onNext: () => void;
  profileId: string;
};

export function ExperienceStep({ onBack, onNext, profileId }: StepProps) {
  const { data: experience = [], isLoading } = useExperienceQuery(
    { enabled: !!profileId },
    { profileId },
  );
  const createExperience = useCreateExperienceMutation();
  const deleteExperience = useDeleteExperienceMutation();
  const { handleSubmit, register, reset } = useForm<ExperienceFormValues>();

  const onSubmit = async (values: ExperienceFormValues) => {
    await createExperience.mutateAsync({
      ...values,
      end_date: values.end_date || null,
      profile_id: profileId,
    });
    reset();
  };

  return (
    <ResumeStepLayout
      title="Experience"
      description="Add roles with concise impact notes, responsibilities, and achievements."
      onBack={onBack}
      onNext={onNext}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-4 md:grid-cols-2"
      >
        <Field label="Company" id="experience-company">
          <Input
            id="experience-company"
            {...register("company_name", { required: true })}
          />
        </Field>
        <Field label="Position" id="experience-position">
          <Input
            id="experience-position"
            {...register("position", { required: true })}
          />
        </Field>
        <Field label="Start date" id="experience-start">
          <Input
            id="experience-start"
            type="date"
            {...register("start_date", { required: true })}
          />
        </Field>
        <Field label="End date" id="experience-end">
          <Input id="experience-end" type="date" {...register("end_date")} />
        </Field>
        <div className="md:col-span-2">
          <Field label="Description" id="experience-description">
            <Textarea
              id="experience-description"
              rows={4}
              {...register("description", { required: true })}
            />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Button type="submit" disabled={createExperience.isPending}>
            <Plus size={14} />
            Add experience
          </Button>
        </div>
      </form>

      <div className="space-y-2">
        {isLoading && <EmptyState>Loading experience...</EmptyState>}
        {!isLoading && experience.length === 0 && (
          <EmptyState>No experience added yet.</EmptyState>
        )}
        {experience.map((item) => (
          <SavedItem key={item.id}>
            <div>
              <p className="font-medium">{item.position}</p>
              <p className="text-sm text-muted-foreground">
                {item.company_name}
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
              aria-label="Delete experience"
              onClick={() => deleteExperience.mutate(item.id)}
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
