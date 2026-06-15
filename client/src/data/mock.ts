import {
  Briefcase,
  Clock,
  Copy,
  Eye,
  FilePlus,
  MapPin,
  PenLine,
  Send,
  UserCircle,
  UserPlus,
  Users,
} from "lucide-react";

const features = [
  {
    icon: UserCircle,
    title: "One master profile",
    description:
      "Fill in your experience, skills, education, and certifications once. Every resume you create pulls from it automatically.",
    tone: "violet",
  },
  {
    icon: Copy,
    title: "Multiple resume versions",
    description:
      "Create tailored resumes for different roles. Each version gets its own shareable link at profyl.io/r/your-slug.",
    tone: "violet",
  },
  {
    icon: PenLine,
    title: "Cover letters, built in",
    description:
      "Write and store cover letters alongside your applications. Never lose a draft or start from scratch again.",
    tone: "teal",
  },
  {
    icon: Briefcase,
    title: "Application tracker",
    description:
      "Track every job from draft to offer. See which resume you sent, which cover letter, and when in one board.",
    tone: "amber",
  },
];

const steps = [
  {
    icon: UserPlus,
    title: "Build your profile",
    description:
      "Add your experience, education, skills, and projects once to your master profile. This is your single source of truth.",
  },
  {
    icon: FilePlus,
    title: "Create tailored resumes",
    description:
      "Spin up a resume version for each role type. Each gets a unique public URL you can share with recruiters directly.",
  },
  {
    icon: Send,
    title: "Track every application",
    description:
      "Log applications with the resume and cover letter you used. Move them through stages from applied to offer.",
  },
];

const pipeline = [
  {
    label: "Applied",
    count: 4,
    color: "bg-slate-400",
    jobs: [
      ["Product Manager", "Notion", "May 30"],
      ["Frontend Lead", "Figma", "May 27"],
    ],
  },
  {
    label: "Interview",
    count: 2,
    color: "bg-profyl-amber",
    jobs: [
      ["Senior Engineer", "Stripe", "May 20"],
      ["Staff Engineer", "Shopify", "May 18"],
    ],
  },
  {
    label: "Offer",
    count: 1,
    color: "bg-profyl-teal",
    jobs: [["UX Engineer", "Vercel", "May 10"]],
  },
];

const analytics = [
  {
    icon: Eye,
    value: "247",
    label: "Resume views this month",
    change: "+18%",
    tone: "violet",
  },
  {
    icon: Users,
    value: "84",
    label: "Unique visitors",
    change: "+9%",
    tone: "teal",
  },
  {
    icon: Clock,
    value: "2m 14s",
    label: "Average time on resume",
    tone: "amber",
  },
  {
    icon: MapPin,
    value: "12 cities",
    label: "Views from across the world",
    tone: "blue",
  },
];

const pricing = [
  {
    tier: "Free",
    price: "$0",
    period: "forever",
    featured: false,
    action: "Get started free",
    features: [
      "2 resume version",
      "5 applications",
      "2 cover letters",
      "Public resume link",
    ],
  },
  {
    tier: "Pro",
    price: "$9",
    period: "per month",
    featured: true,
    action: "Upgrade to Pro",
    features: [
      "Unlimited resumes",
      "Unlimited applications",
      "Unlimited cover letters",
      "Custom slug",
      "Full analytics and visitor map",
    ],
  },
  {
    tier: "Enterprise",
    price: "$19",
    period: "per month",
    featured: true,
    action: "Upgrade to Pro+",
    features: [
      "All Pro features included",
      "AI cover letters",
      "AI resume tailoring",
      "AI job matching",
      "Priority support",
    ],
  },
];

export { features, steps, pipeline, analytics, pricing };
