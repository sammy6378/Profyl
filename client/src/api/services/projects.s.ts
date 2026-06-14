import {
  getRequest,
  postRequest,
  patchRequest,
  deleteRequest,
} from "@/api/api-call";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type Project = {
  id: string;
  profile_id: string;
  title: string;
  description: string;
  thumbnail: string;
  github_url: string;
  live_url: string;
  created_at: string;
  updated_at: string;
};

export type CreateProjectPayload = {
  profile_id: string;
  title: string;
  description: string;
  thumbnail: string;
  github_url: string;
  live_url: string;
};

export type UpdateProjectPayload = Partial<CreateProjectPayload>;

export const projectService = {
  getProjects(profileId?: string) {
    const params = new URLSearchParams();

    if (profileId) {
      params.append("profileId", profileId);
    }

     return getRequest<Project[]>(
       `projects${params.toString() ? `?${params.toString()}` : ""}`,
     );
  },

  getProject(id: string) {
    return getRequest<Project>(`projects/${encodeURIComponent(id)}`);
  },

  createProject(payload: CreateProjectPayload) {
    return postRequest<Project, CreateProjectPayload>("projects", payload);
  },

  updateProject(id: string, payload: UpdateProjectPayload) {
    return patchRequest<Project, UpdateProjectPayload>(
      `projects/${encodeURIComponent(id)}`,
      payload,
    );
  },

  deleteProject(id: string) {
    return deleteRequest<void>(`projects/${encodeURIComponent(id)}`);
  },
};

const DEFAULT_STALE = 1000 * 60;
const DEFAULT_GC = 1000 * 60 * 5;

export function useProjectsQuery(
  options?: { enabled?: boolean },
  filter?: { profileId?: string },
) {
  return useQuery({
    queryKey: ["projects", filter?.profileId],
    queryFn: () => projectService.getProjects(filter?.profileId),
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: options?.enabled ?? true,
  });
}

export function useProjectQuery(id?: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["project", id],
    queryFn: async () => {
      if (!id) throw new Error("Project id is required");
      return projectService.getProject(id);
    },
    staleTime: DEFAULT_STALE,
    gcTime: DEFAULT_GC,
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useCreateProjectMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProjectPayload) =>
      projectService.createProject(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useUpdateProjectMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateProjectPayload;
    }) => projectService.updateProject(id, payload),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      if (data?.id) qc.invalidateQueries({ queryKey: ["project", data.id] });
    },
  });
}

export function useDeleteProjectMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => projectService.deleteProject(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}
