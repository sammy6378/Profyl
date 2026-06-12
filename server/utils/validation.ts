import Z from 'zod';

export const validate = <T>(schema: Z.ZodSchema<T>, data: unknown): T => {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof Z.ZodError) {
      throw new Error(
        `Validation failed: ${error.issues.map((e) => e.message).join(', ')}`,
      );
    }
    throw error;
  }
};

export const validateParams = <T>(
  schema: Z.ZodSchema<T>,
  params: unknown,
): T => {
  try {
    return schema.parse(params);
  } catch (error) {
    if (error instanceof Z.ZodError) {
      throw new Error(
        `Parameter validation failed: ${error.issues.map((e) => e.message).join(', ')}`,
      );
    }
    throw error;
  }
};

export const validateQuery = <T>(schema: Z.ZodSchema<T>, query: unknown): T => {
  try {
    return schema.parse(query);
  } catch (error) {
    if (error instanceof Z.ZodError) {
      throw new Error(
        `Query validation failed: ${error.issues.map((e) => e.message).join(', ')}`,
      );
    }
    throw error;
  }
};

// password regex
export const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

// email regex
export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// auth schemas
export const signUpSchema = Z.object({
  email: Z.string().email(),
  role: Z.enum(['USER', 'ADMIN']).optional(),
}).strict();

export const signInSchema = Z.object({
  email: Z.string().email(),
  password: Z.string().min(6),
}).strict();

export const changePasswordSchema = Z.object({
  oldPassword: Z.string().min(6),
  newPassword: Z.string().min(6).regex(passwordRegex),
}).strict();

export const resetEmailSchema = Z.object({
  email: Z.string().email(),
}).strict();

export const resetPasswordSchema = Z.object({
  newPassword: Z.string().min(6).regex(passwordRegex),
}).strict();

export const activateUserSchema = Z.object({
  activation_token: Z.string(),
  activation_code: Z.string().min(1),
  password: Z.string().min(6).regex(passwordRegex),
}).strict();

// helper schemas
const uuidSchema = Z.string().uuid();

const dateStringSchema = Z.string()
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Invalid date',
  })
  .transform((value) => new Date(value));

const urlSchema = Z.preprocess(
  (value) => (value === '' ? undefined : value),
  Z.string().url().optional(),
);
const slugSchema = Z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
  message: 'Slug must be lowercase alphanumeric and may include dashes',
});

export const profileSchema = Z.object({
  auth_id: uuidSchema,
  first_name: Z.string().min(1),
  last_name: Z.string().min(1),
  title: Z.string().min(1),
  phone: Z.string().min(1),
  location: Z.string().min(1),
  bio: Z.string().min(1).optional(),
  avatar_url: urlSchema.optional(),
  social_links: Z.record(Z.string(), Z.string()).optional(),
}).strict();

export const experienceSchema = Z.object({
  profile_id: uuidSchema,
  company_name: Z.string().min(1),
  position: Z.string().min(1),
  start_date: dateStringSchema,
  end_date: dateStringSchema.optional(),
  description: Z.string().min(1),
}).strict();

export const projectSchema = Z.object({
  profile_id: uuidSchema,
  title: Z.string().min(1),
  description: Z.string().min(1),
  thumbnail: urlSchema.optional(),
  github_url: urlSchema,
  live_url: urlSchema,
}).strict();

export const skillSchema = Z.object({
  name: Z.string().min(1),
}).strict();

export const profileSkillSchema = Z.object({
  profile_id: uuidSchema,
  skill_id: uuidSchema,
  category: Z.string().min(1).trim(),
  level: Z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional(),
}).strict();

export type CreateProfileSkillDto = Z.infer<typeof profileSkillSchema>;

export const educationSchema = Z.object({
  profile_id: uuidSchema,
  institution: Z.string().min(1),
  degree: Z.string().min(1),
  field_of_study: Z.string().min(1),
  start_date: dateStringSchema,
  end_date: dateStringSchema.optional(),
}).strict();

export const certificationSchema = Z.object({
  profile_id: uuidSchema,
  title: Z.string().min(1),
  issuer: Z.string().min(1),
  issue_date: dateStringSchema,
  credential_url: urlSchema.optional(),
}).strict();

export const resumeSchema = Z.object({
  profile_id: uuidSchema,
  name: Z.string().min(1),
  slug: slugSchema,
  headline: Z.string().min(1).optional(),
  summary_override: Z.string().min(1),
  visibility: Z.enum(['PUBLIC', 'PRIVATE']),
}).strict();

export const coverLetterSchema = Z.object({
  profile_id: uuidSchema,
  resume_id: uuidSchema,
  title: Z.string().min(1),
  company: Z.string().min(1),
  role: Z.string().min(1),
  content: Z.string().min(1),
}).strict();

export const applicationSchema = Z.object({
  profile_id: uuidSchema,
  resume_id: uuidSchema,
  cover_letter_id: uuidSchema,
  company: Z.string().min(1),
  role: Z.string().min(1),
  source: Z.string().min(1).optional(),
  job_url: urlSchema,
  location: Z.string().min(1).optional(),
  status: Z.enum([
    'DRAFT',
    'APPLIED',
    'REVIEWING',
    'INTERVIEW',
    'OFFER',
    'REJECTED',
  ]),
  notes: Z.string().min(1),
  applied_at: dateStringSchema.optional(),
}).strict();

export const analyticsSchema = Z.object({
  profile_id: uuidSchema,
  resume_id: uuidSchema,
  ip: Z.string().min(1),
  user_agent: Z.string().min(1),
  event: Z.string().min(1),
  resume_url: urlSchema,
}).strict();
