import { useForm } from "react-hook-form";
import { Plus, Trash2, Search, X } from "lucide-react";
import {
  useCreateProfileSkillMutation,
  useDeleteProfileSkillMutation,
  useSkillsQuery,
  useProfileSkillsWithDetails,
  useCreateSkillMutation,
} from "@/api/services/skills.s";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { EmptyState, ResumeStepLayout, SavedItem } from "./ResumeStepLayout";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";

type skillsFormValues = {
  name: string;
  skill_id: string;
  category: string;
  level?: string;
};

type StepProps = {
  isFirst?: boolean;
  onBack: () => void;
  onNext: () => void;
  profileId: string;
};

// Skill level badges with colors
const levelColors: Record<string, string> = {
  BEGINNER: "bg-gray-100 text-gray-700",
  INTERMEDIATE: "bg-blue-100 text-blue-700",
  ADVANCED: "bg-purple-100 text-purple-700",
  EXPERT: "bg-amber-100 text-amber-700",
};

const levelOrder = {
  BEGINNER: 0,
  INTERMEDIATE: 1,
  ADVANCED: 2,
  EXPERT: 3,
};

export function SkillsStep({ isFirst, onBack, onNext, profileId }: StepProps) {
  const { data: allSkills = [], isLoading: isLoadingSkills } = useSkillsQuery();
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const createSkill = useCreateSkillMutation();
  const {
    profileSkills = [],
    groupedByCategory,
    isLoading: isLoadingProfileSkills,
  } = useProfileSkillsWithDetails(profileId);

  const createProfileSkill = useCreateProfileSkillMutation();
  const deleteProfileSkill = useDeleteProfileSkillMutation();

  const { handleSubmit, register, reset, setValue, watch } =
    useForm<skillsFormValues>({
      defaultValues: {
        name: "",
        skill_id: "",
        category: "Technical",
        level: "INTERMEDIATE",
      },
      mode: "onChange",
    });

  const selectedSkillName = watch("name");
  const selectedSkillId = watch("skill_id");

  // Filter skills based on search term and exclude already added ones
  const filteredSkills = useMemo(() => {
    const available = allSkills.filter(
      (skill) => !profileSkills.some((ps) => ps.skill_id === skill.id),
    );

    if (!searchTerm.trim()) return available;

    return available.filter((skill) =>
      skill.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [allSkills, profileSkills, searchTerm]);

  // Check if search term matches an existing skill
  const exactMatchExists = useMemo(() => {
    return filteredSkills.some(
      (skill) => skill.name.toLowerCase() === searchTerm.toLowerCase(),
    );
  }, [filteredSkills, searchTerm]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCreateNewSkill = useCallback(async () => {
    if (!searchTerm.trim()) return;

    try {
      const newSkill = await createSkill.mutateAsync({
        name: searchTerm.trim(),
      });
      setSearchTerm("");
      setIsDropdownOpen(false);

      // Auto-select the newly created skill
      setValue("name", newSkill.name);
      setValue("skill_id", newSkill.id);
    } catch (error) {
      toast.error("Failed to create skill");
      console.error("Failed to create skill:", error);
    }
  }, [searchTerm, createSkill, setValue]);

  const handleSelectSkill = useCallback(
    (skill: { id: string; name: string }) => {
      setValue("name", skill.name);
      setValue("skill_id", skill.id);
      setSearchTerm("");
      setIsDropdownOpen(false);
    },
    [setValue],
  );

  const handleClearSelection = useCallback(() => {
    setValue("name", "");
    setValue("skill_id", "");
    setSearchTerm("");
    setIsDropdownOpen(false);
  }, [setValue]);

  const onSubmit = useCallback(
    async (values: skillsFormValues) => {
      if (!profileId) return;

      let skillId = values.skill_id;

      if (!skillId && values.name) {
        const existingSkill = allSkills.find(
          (s) => s.name.toLowerCase() === values.name.toLowerCase(),
        );

        if (existingSkill) {
          skillId = existingSkill.id;
        } else {
          console.error(
            "Skill not found. Please select from dropdown or create new.",
          );
          return;
        }
      }

      if (!skillId) {
        console.error("No skill selected");
        return;
      }

      await createProfileSkill.mutateAsync({
        profile_id: profileId,
        skill_id: skillId,
        category: values.category || "Technical",
        level: values.level,
      });

      toast.success("Skill created succesfully");

      reset({
        level: "INTERMEDIATE",
        name: "",
        skill_id: "",
        category: "Technical",
      });
      setSearchTerm("");
    },
    [profileId, allSkills, createProfileSkill, reset],
  );

  const getLevelBadgeColor = (level?: string) => {
    return (
      levelColors[level?.toUpperCase() || "BEGINNER"] || levelColors.BEGINNER
    );
  };

  // Sort skills by level (expert to beginner)
  const sortedProfileSkills = useMemo(() => {
    return [...profileSkills].sort((a, b) => {
      return (
        (levelOrder[b.level?.toUpperCase() as keyof typeof levelOrder] || 0) -
        (levelOrder[a.level?.toUpperCase() as keyof typeof levelOrder] || 0)
      );
    });
  }, [profileSkills]);

  const isLoading = isLoadingSkills || isLoadingProfileSkills;

  return (
    <ResumeStepLayout
      title="Skills"
      description="Add your technical skills, tools, and competencies. Type to search, select from dropdown, or create new skills."
      isFirst={isFirst}
      onBack={onBack}
      onNext={onNext}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr_auto] md:items-end">
          {/* Skill selection with search/autocomplete */}
          <div className="relative" ref={dropdownRef}>
            <Label
              htmlFor="skill-name"
              className="mb-1 block text-xs text-muted-foreground"
            >
              Skill
            </Label>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                id="skill-name"
                className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-8 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                placeholder="Search or type new skill..."
                value={searchTerm || selectedSkillName}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchTerm(value);
                  setValue("name", value);
                  if (value !== selectedSkillName) {
                    setValue("skill_id", "");
                  }
                  setIsDropdownOpen(true);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                autoComplete="off"
              />
              {(selectedSkillName || searchTerm) && (
                <button
                  type="button"
                  onClick={handleClearSelection}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Dropdown */}
            {isDropdownOpen && (searchTerm || filteredSkills.length > 0) && (
              <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-border bg-popover shadow-lg">
                {filteredSkills.length > 0 && (
                  <>
                    {filteredSkills.map((skill) => (
                      <button
                        key={skill.id}
                        type="button"
                        className="flex w-full items-center px-3 py-2 text-left text-sm hover:bg-accent"
                        onClick={() => handleSelectSkill(skill)}
                      >
                        {skill.name}
                      </button>
                    ))}
                  </>
                )}

                {/* Create new skill option */}
                {searchTerm && !exactMatchExists && (
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 border-t border-border px-3 py-2 text-left text-sm text-primary hover:bg-accent"
                    onClick={handleCreateNewSkill}
                    disabled={createSkill.isPending}
                  >
                    <Plus size={14} />
                    <span>
                      {createSkill.isPending
                        ? "Creating..."
                        : `Create "${searchTerm}"`}
                    </span>
                  </button>
                )}

                {filteredSkills.length === 0 && !searchTerm && (
                  <div className="px-3 py-2 text-sm text-muted-foreground">
                    Type to search for skills
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Category */}
          <div>
            <Label
              htmlFor="category"
              className="mb-1 block text-xs text-muted-foreground"
            >
              Category
            </Label>
            <select
              id="category"
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              {...register("category")}
            >
              <option value="Technical">Technical</option>
              <option value="Soft Skills">Soft Skills</option>
              <option value="Languages">Languages</option>
              <option value="Tools">Tools</option>
              <option value="Databases">Databases</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Level with Select component */}
          <div>
            <Label
              htmlFor="level"
              className="mb-1 block text-xs text-muted-foreground"
            >
              Proficiency
            </Label>
            <Select
              defaultValue="INTERMEDIATE"
              onValueChange={(value) => setValue("level", value)}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BEGINNER">Beginner</SelectItem>
                <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                <SelectItem value="ADVANCED">Advanced</SelectItem>
                <SelectItem value="EXPERT">Expert</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            disabled={
              createProfileSkill.isPending ||
              !selectedSkillName ||
              !selectedSkillId
            }
          >
            <Plus size={14} className="mr-1" />
            Add
          </Button>
        </div>
      </form>

      <div className="space-y-4">
        {isLoading && <EmptyState>Loading skills...</EmptyState>}
        {!isLoading && profileSkills.length === 0 && (
          <EmptyState>
            No skills added yet. Add your first skill above.
          </EmptyState>
        )}

        {/* Group by category */}
        {groupedByCategory &&
          Object.entries(groupedByCategory).map(([category, skills]) => (
            <div key={category} className="space-y-2">
              <h3 className="text-sm font-semibold text-muted-foreground">
                {category}
              </h3>
              <div className="space-y-2">
                {skills.map((profileSkill) => (
                  <SavedItem key={profileSkill.id}>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">
                        {profileSkill.skillDetails?.name || "Unknown"}
                      </p>
                      <Badge className={getLevelBadgeColor(profileSkill.level)}>
                        {profileSkill.level?.toLowerCase() || "beginner"}
                      </Badge>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete ${profileSkill.skillDetails?.name}`}
                      onClick={() => deleteProfileSkill.mutate(profileSkill.id)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </SavedItem>
                ))}
              </div>
            </div>
          ))}

        {/* Display without grouping if groupedByCategory is not available */}
        {!groupedByCategory &&
          sortedProfileSkills.map((profileSkill) => (
            <SavedItem key={profileSkill.id}>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">
                  {profileSkill.skillDetails?.name || "Unknown"}
                </p>
                {profileSkill.category && (
                  <Badge variant="outline" className="text-xs">
                    {profileSkill.category}
                  </Badge>
                )}
                <Badge className={getLevelBadgeColor(profileSkill.level)}>
                  {profileSkill.level?.toLowerCase() || "beginner"}
                </Badge>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Delete ${profileSkill.skillDetails?.name}`}
                onClick={() => deleteProfileSkill.mutate(profileSkill.id)}
              >
                <Trash2 size={14} />
              </Button>
            </SavedItem>
          ))}
      </div>
    </ResumeStepLayout>
  );
}
