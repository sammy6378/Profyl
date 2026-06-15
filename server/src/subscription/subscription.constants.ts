import { Plan } from '../generated/enums';

export const PLAN_LIMITS = {
  [Plan.FREE]: {
    resumes: 2,
    applications: 5,
    coverLetters: 2,

    features: {
      customSlug: false,
      visitorMap: false,
      aiCoverLetter: false,
      aiResumeTailoring: false,
    },
  },

  [Plan.PRO]: {
    resumes: Infinity,
    applications: Infinity,
    coverLetters: Infinity,

    features: {
      customSlug: true,
      visitorMap: true,
      aiCoverLetter: false,
      aiResumeTailoring: false,
    },
  },

  [Plan.ENTERPRISE]: {
    resumes: Infinity,
    applications: Infinity,
    coverLetters: Infinity,

    features: {
      customSlug: true,
      visitorMap: true,
      aiCoverLetter: true,
      aiResumeTailoring: true,
    },
  },
};
