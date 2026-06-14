import { useForm } from "react-hook-form";
import { Code2, Link, Plus, Trash2 } from "lucide-react";
import {
  useCreateProjectMutation,
  useDeleteProjectMutation,
  useProjectsQuery,
  type CreateProjectPayload,
} from "@/api/services/projects.s";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, ResumeStepLayout, SavedItem } from "./ResumeStepLayout";

type ProjectFormValues = Omit<CreateProjectPayload, "profile_id">;

type StepProps = {
  onBack: () => void;
  onNext: () => void;
  profileId: string;
};

export function ProjectsStep({ onBack, onNext, profileId }: StepProps) {
  const { data: projects = [], isLoading } = useProjectsQuery(
    { enabled: !!profileId },
    { profileId },
  );
  const createProject = useCreateProjectMutation();
  const deleteProject = useDeleteProjectMutation();
  const { handleSubmit, register, reset } = useForm<ProjectFormValues>();

  const onSubmit = async (values: ProjectFormValues) => {
    await createProject.mutateAsync({ ...values, profile_id: profileId });
    reset();
  };

  return (
    <ResumeStepLayout
      title="Projects"
      description="Add portfolio projects, links, and a short description of what you built."
      onBack={onBack}
      onNext={onNext}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-2">
        <Field label="Project title" id="project-title">
          <Input id="project-title" {...register("title", { required: true })} />
        </Field>
        <Field label="GitHub URL" id="project-github">
          <Input id="project-github" placeholder="https://github.com/..." {...register("github_url", { required: true })} />
        </Field>
        <Field label="Live URL" id="project-live">
          <Input id="project-live" placeholder="https://..." {...register("live_url", { required: true })} />
        </Field>
        <div className="md:col-span-2">
          <Field label="Description" id="project-description">
            <Textarea id="project-description" rows={4} {...register("description", { required: true })} />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Button type="submit" disabled={createProject.isPending}>
            <Plus size={14} />
            Add project
          </Button>
        </div>
      </form>

      <div className="space-y-2">
        {isLoading && <EmptyState>Loading projects...</EmptyState>}
        {!isLoading && projects.length === 0 && <EmptyState>No projects added yet.</EmptyState>}
        {projects.map((project) => (
          <SavedItem key={project.id}>
            <div>
              <p className="font-medium">{project.title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{project.description}</p>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Code2 size={12} />
                  GitHub
                </span>
                <span className="inline-flex items-center gap-1">
                  <Link size={12} />
                  Live
                </span>
              </div>
            </div>
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Delete project" onClick={() => deleteProject.mutate(project.id)}>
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
