import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, VISIBLE } from '../generated/client';
import { DbService } from '../db/db.service';

@Injectable()
export class ResumeService {
  constructor(private readonly dbService: DbService) {}

  async create(createResumeDto: Prisma.ResumeCreateInput) {
    return await this.dbService.resume.create({
      data: createResumeDto,
    });
  }

  async findAll(profileId: string) {
    if (profileId) {
      return await this.dbService.resume.findMany({
        where: { profile_id: profileId },
      });
    }
    return await this.dbService.resume.findMany();
  }

  async getPublicResume(slug: string) {
    const resume = await this.dbService.resume.findFirst({
      where: {
        slug,
        visibility: VISIBLE.PUBLIC,
      },
      include: {
        ResumeExperience: {
          include: { Experience: true },
          orderBy: { order: 'asc' },
        },
        ResumeEducation: {
          include: { Education: true },
          orderBy: { order: 'asc' },
        },
        ResumeProject: {
          include: { Project: true },
          orderBy: { order: 'asc' },
        },
        ResumeSkill: {
          include: { Skill: true },
          orderBy: { order: 'asc' },
        },
        ResumeCertification: {
          include: { Certification: true },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!resume) {
      throw new NotFoundException('Resume not found or private');
    }

    return resume;
  }

  async getProfileViaResume(resumeId: string) {
    const resume = await this.dbService.resume.findUnique({
      where: { id: resumeId },
      include: {
        Profile: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            social_links: true,
            phone: true,
            title: true,
            location: true,
            bio: true,
            User: {
              select: {
                email: true,
              },
            },
          },
        },
      },
    });

    if (!resume) {
      throw new NotFoundException(`Resume with ID ${resumeId} not found`);
    }

    return {
      id: resume.Profile.id,
      first_name: resume.Profile.first_name,
      last_name: resume.Profile.last_name,
      phone: resume.Profile.phone,
      social_links: resume.Profile.social_links,
      email: resume.Profile.User.email,
      title: resume.Profile.title,
      location: resume.Profile.location,
      bio: resume.Profile.bio,
    };
  }

  async getResumeWithItems(id: string) {
    return await this.dbService.resume.findUnique({
      where: { id },
      include: {
        ResumeExperience: {
          include: { Experience: true },
          orderBy: { order: 'asc' },
        },
        ResumeEducation: {
          include: { Education: true },
          orderBy: { order: 'asc' },
        },
        ResumeProject: {
          include: { Project: true },
          orderBy: { order: 'asc' },
        },
        ResumeSkill: {
          include: { Skill: true },
          orderBy: { order: 'asc' },
        },
        ResumeCertification: {
          include: { Certification: true },
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async updateResumeItems(
    id: string,
    payload: {
      experience?: { id: string; order: number }[];
      education?: { id: string; order: number }[];
      projects?: { id: string; order: number }[];
      skills?: { id: string; order: number }[];
      certifications?: { id: string; order: number }[];
    },
  ) {
    await this.dbService.$transaction(async (tx) => {
      const resolveSkillId = async (value: string) => {
        const directSkill = await tx.skill.findUnique({
          where: { id: value },
          select: { id: true },
        });

        if (directSkill) {
          return directSkill.id;
        }

        const profileSkill = await tx.profileSkill.findUnique({
          where: { id: value },
          select: { skill_id: true },
        });

        if (profileSkill) {
          return profileSkill.skill_id;
        }

        throw new NotFoundException(`Skill with ID ${value} not found`);
      };

      // Delete existing items and create new ones with order
      if (payload.experience) {
        await tx.resumeExperience.deleteMany({
          where: { resume_id: id },
        });
        for (const item of payload.experience) {
          await tx.resumeExperience.create({
            data: {
              resume_id: id,
              experience_id: item.id,
              order: item.order,
            },
          });
        }
      }

      if (payload.education) {
        await tx.resumeEducation.deleteMany({
          where: { resume_id: id },
        });
        for (const item of payload.education) {
          await tx.resumeEducation.create({
            data: {
              resume_id: id,
              education_id: item.id,
              order: item.order,
            },
          });
        }
      }

      if (payload.projects) {
        await tx.resumeProject.deleteMany({
          where: { resume_id: id },
        });
        for (const item of payload.projects) {
          await tx.resumeProject.create({
            data: {
              resume_id: id,
              project_id: item.id,
              order: item.order,
            },
          });
        }
      }

      if (payload.skills) {
        await tx.resumeSkill.deleteMany({
          where: { resume_id: id },
        });
        for (const item of payload.skills) {
          const skillId = await resolveSkillId(item.id);
          await tx.resumeSkill.create({
            data: {
              resume_id: id,
              skill_id: skillId,
              order: item.order,
            },
          });
        }
      }

      if (payload.certifications) {
        await tx.resumeCertification.deleteMany({
          where: { resume_id: id },
        });
        for (const item of payload.certifications) {
          await tx.resumeCertification.create({
            data: {
              resume_id: id,
              certification_id: item.id,
              order: item.order,
            },
          });
        }
      }
    });

    return this.getResumeWithItems(id);
  }

  async findOne(id: string) {
    return await this.dbService.resume.findUnique({
      where: {
        id,
      },
    });
  }

  async update(id: string, updateResumeDto: Prisma.ResumeUpdateInput) {
    return await this.dbService.resume.update({
      where: {
        id,
      },
      data: updateResumeDto,
    });
  }

  async remove(id: string) {
    return await this.dbService.resume.delete({
      where: {
        id,
      },
    });
  }
}
