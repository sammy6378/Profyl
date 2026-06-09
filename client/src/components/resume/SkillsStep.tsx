import { useForm } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import {
  useCreateSkillMutation,
  useDeleteSkillMutation,
  useSkillsQuery,
  type CreateSkillPayload,
} from "@/api/services/skills.s";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState, ResumeStepLayout, SavedItem } from "./ResumeStepLayout";

type StepProps = {
  isFirst?: boolean;
  onBack: () => void;
  onNext: () => void;
};

export function SkillsStep({ isFirst, onBack, onNext }: StepProps) {
  const { data: skills = [], isLoading } = useSkillsQuery();
  const createSkill = useCreateSkillMutation();
  const deleteSkill = useDeleteSkillMutation();
  const { handleSubmit, register, reset } = useForm<CreateSkillPayload>({
    defaultValues: { level: "Intermediate", name: "" },
  });

  const onSubmit = async (values: CreateSkillPayload) => {
    await createSkill.mutateAsync(values);
    reset({ level: "Intermediate", name: "" });
  };

  return (
    <ResumeStepLayout
      title="Skills"
      description="Add the core tools, languages, and strengths you want this resume to emphasize."
      isFirst={isFirst}
      onBack={onBack}
      onNext={onNext}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-[1fr_180px_auto] md:items-end">
        <div>
          <Label htmlFor="skill-name" className="mb-1 block text-xs text-muted-foreground">
            Skill
          </Label>
          <Input id="skill-name" placeholder="React" {...register("name", { required: true })} />
        </div>
        <div>
          <Label htmlFor="skill-level" className="mb-1 block text-xs text-muted-foreground">
            Level
          </Label>
          <select
            id="skill-level"
            className="h-8 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            {...register("level", { required: true })}
          >
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
            <option>Expert</option>
          </select>
        </div>
        <Button type="submit" disabled={createSkill.isPending}>
          <Plus size={14} />
          Add
        </Button>
      </form>

      <div className="space-y-2">
        {isLoading && <EmptyState>Loading skills...</EmptyState>}
        {!isLoading && skills.length === 0 && <EmptyState>No skills added yet.</EmptyState>}
        {skills.map((skill) => (
          <SavedItem key={skill.id}>
            <div>
              <p className="font-medium">{skill.name}</p>
              <Badge variant="outline" className="mt-1 text-xs">
                {skill.level}
              </Badge>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete ${skill.name}`}
              onClick={() => deleteSkill.mutate(skill.id)}
            >
              <Trash2 size={14} />
            </Button>
          </SavedItem>
        ))}
      </div>
    </ResumeStepLayout>
  );
}
