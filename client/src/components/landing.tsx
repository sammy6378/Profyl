import { ArrowRight, Check, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { DashboardMockup } from "./dashboardMockup";
import { analytics, features, pipeline, pricing, steps } from "../data/mock";

const navItems = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "Pricing", href: "#pricing" },
];

const heroBadges = [
  {
    label: "Resume analytics included",
    detail: "Live view tracking",
    side: "right",
    className: "right-8 top-32",
    tone: "violet",
  },
  {
    label: "3 tailored resumes",
    detail: "Ready for each role",
    side: "left",
    className: "left-10 top-48",
    tone: "teal",
  },
  {
    label: "Cover letters",
    detail: "Drafted in minutes",
    side: "right",
    className: "right-16 top-72",
    tone: "amber",
  },
  {
    label: "Pipeline clarity",
    detail: "Every application sorted",
    side: "left",
    className: "left-20 top-88",
    tone: "blue",
  },
];

function Logo({ muted = false }: { muted?: boolean }) {
  return (
    <a
      href="#top"
      className={cn(
        "text-xl font-black tracking-tight",
        muted ? "text-white/45" : "text-profyl-ink",
      )}
    >
      prof<span className="text-profyl-violet">yl</span>
    </a>
  );
}

function SectionHeader({
  eyebrow,
  title,
  description,
  inverse = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  inverse?: boolean;
}) {
  return (
    <div>
      <div
        className={cn(
          "mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider",
          inverse ? "text-profyl-teal" : "text-profyl-violet",
        )}
      >
        <span
          className={cn(
            "h-0.5 w-5 rounded-full",
            inverse ? "bg-profyl-teal" : "bg-profyl-violet",
          )}
        />
        {eyebrow}
      </div>
      <h2
        className={cn(
          "max-w-3xl text-3xl font-black leading-tight tracking-tight sm:text-5xl",
          inverse && "text-white",
        )}
      >
        {title}
      </h2>
      <p
        className={cn(
          "mt-4 max-w-xl text-base leading-7 sm:text-lg",
          inverse ? "text-white/55" : "text-muted-foreground",
        )}
      >
        {description}
      </p>
    </div>
  );
}

function ToneIcon({
  icon: Icon,
  tone = "violet",
}: {
  icon: React.ComponentType<{ className?: string }>;
  tone?: string;
}) {
  return (
    <div
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-lg",
        tone === "teal" && "bg-profyl-teal/10 text-profyl-teal",
        tone === "amber" && "bg-profyl-amber/10 text-profyl-amber",
        tone === "blue" && "bg-sky-50 text-sky-700",
        tone === "violet" && "bg-profyl-violet/10 text-profyl-violet",
      )}
    >
      <Icon className="size-5" />
    </div>
  );
}

function HeroBadge({
  badge,
  index,
}: {
  badge: (typeof heroBadges)[number];
  index: number;
}) {
  return (
    <motion.div
      className={cn(
        "absolute hidden w-52 rounded-lg border bg-white/85 p-3 text-left shadow-[0_10px_20px_rgb(15_23_42/0.12)] backdrop-blur lg:block",
        badge.className,
      )}
      initial={{
        opacity: 0,
        x: badge.side === "right" ? 28 : -28,
        y: 10,
      }}
      animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
      transition={{
        delay: 0.18 + index * 0.12,
        duration: 0.7,
        y: {
          delay: 0.9 + index * 0.15,
          duration: 4 + index * 0.35,
          repeat: Infinity,
          ease: "easeInOut",
        },
      }}
    >
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "size-2.5 rounded-full",
            badge.tone === "violet" && "bg-profyl-violet",
            badge.tone === "teal" && "bg-profyl-teal",
            badge.tone === "amber" && "bg-profyl-amber",
            badge.tone === "blue" && "bg-sky-500",
          )}
        />
        <div className="text-sm font-black text-profyl-ink">{badge.label}</div>
      </div>
      <div className="mt-1 text-xs font-medium text-muted-foreground">
        {badge.detail}
      </div>
    </motion.div>
  );
}

function Landing() {
  const navigate = useNavigate();
  return (
    <div
      id="top"
      className="min-h-screen overflow-hidden bg-background text-foreground"
    >
      <header className="fixed inset-x-0 top-0 z-50 border-b bg-background/85 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-10">
          <Logo />
          <div className="hidden items-center gap-10 md:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-muted-foreground transition hover:text-profyl-violet"
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => navigate("/signin")}
              variant="outline"
              className="hidden sm:inline-flex"
            >
              Sign in
            </Button>
            <Button onClick={() => navigate("/signup")} variant="brand">
              Get started
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </nav>
      </header>

      <main>
        <section className="relative px-5 pb-20 pt-32 text-center lg:px-10 lg:pt-40">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgb(108_99_255/0.14),transparent_70%),radial-gradient(ellipse_45%_35%_at_80%_78%,rgb(34_211_165/0.12),transparent_65%)]" />
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle,rgb(108_99_255/0.14)_1px,transparent_1px)] bg-size-[32px_32px] mask-[radial-gradient(ellipse_70%_70%_at_50%_45%,black,transparent)]" />
          {heroBadges.map((badge, index) => (
            <HeroBadge key={badge.label} badge={badge} index={index} />
          ))}
          <div className="mx-auto max-w-4xl">
            <div className="mb-7 flex justify-center gap-2 lg:hidden">
              <Badge variant="violet" className="px-4 py-1.5">
                <span className="size-1.5 rounded-full bg-profyl-teal" />
                Resume analytics included
              </Badge>
            </div>
            <h1 className="text-balance text-5xl font-black leading-[1.04] tracking-tight sm:text-7xl lg:text-8xl">
              Your career.{" "}
              <span className="text-profyl-violet">One profile.</span>{" "}
              <span className="bg-linear-to-r from-profyl-violet to-profyl-teal bg-clip-text text-transparent">
                Every opportunity.
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              Build your professional identity once. Create tailored resumes,
              write cover letters, and track every application all in one place.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Button
                onClick={() => navigate("/signup")}
                variant="brand"
                size="xl"
              >
                Start for free
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button asChild variant="outline" size="xl">
                <a href="#how">See how it works</a>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <div className="flex -space-x-2">
                {["JK", "AM", "TR", "SL", "OP"].map((initials, index) => (
                  <span
                    key={initials}
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full border-2 border-white text-[11px] font-bold text-white",
                      [
                        "bg-profyl-violet",
                        "bg-profyl-teal",
                        "bg-profyl-amber",
                        "bg-violet-500",
                        "bg-pink-500",
                      ][index],
                    )}
                  >
                    {initials}
                  </span>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">2,400+</strong>{" "}
                professionals already use Profyl
              </p>
            </div>
          </div>
          <DashboardMockup />
        </section>

        <section
          id="features"
          className="bg-white px-5 py-20 lg:px-10 lg:py-28"
        >
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              eyebrow="Features"
              title="Everything your career needs."
              description="A clean, focused toolkit that keeps your professional life organised without the noise."
            />
            <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_0.95fr] lg:items-center">
              <div className="space-y-7">
                {features.map((feature) => (
                  <div key={feature.title} className="flex gap-4">
                    <ToneIcon icon={feature.icon} tone={feature.tone} />
                    <div>
                      <h3 className="text-lg font-bold">{feature.title}</h3>
                      <p className="mt-1 leading-7 text-muted-foreground">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border bg-background p-5 shadow-sm">
                <div className="rounded-xl border bg-white p-5">
                  <div className="text-lg font-bold">Alex Kimani</div>
                  <div className="mb-3 text-sm text-muted-foreground">
                    Senior Frontend Engineer - Nairobi, KE
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "React",
                      "TypeScript",
                      "Node.js",
                      "PostgreSQL",
                      "Figma",
                    ].map((skill, index) => (
                      <Badge
                        key={skill}
                        variant={index > 1 ? "teal" : "violet"}
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="my-3 grid gap-3 sm:grid-cols-2">
                  {["profyl.io/r/stripe-fe", "profyl.io/r/alex-k"].map(
                    (url, index) => (
                      <div key={url} className="rounded-xl border bg-white p-4">
                        <div className="mb-1 text-xs text-muted-foreground">
                          Resume - {index === 0 ? "Stripe apply" : "General"}
                        </div>
                        <div className="break-all text-sm font-semibold">
                          {url}
                        </div>
                      </div>
                    ),
                  )}
                </div>
                <div className="flex items-center gap-3 rounded-xl border bg-white p-4">
                  <ToneIcon icon={Eye} tone="teal" />
                  <div>
                    <div className="text-xl font-black">247</div>
                    <div className="text-sm text-muted-foreground">
                      resume views this month
                    </div>
                  </div>
                  <Badge
                    variant="teal"
                    className="ml-auto hidden sm:inline-flex"
                  >
                    +18% vs last month
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="how"
          className="bg-profyl-ink px-5 py-20 lg:px-10 lg:py-28"
        >
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              eyebrow="How it works"
              title="Set up once. Apply everywhere."
              description="From blank page to live resume in under five minutes."
              inverse
            />
            <div className="mt-14 grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <div key={step.title}>
                  <div className="text-6xl font-black leading-none text-white/10">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <div className="-mt-2 mb-5 flex size-12 items-center justify-center rounded-xl bg-profyl-violet/20 text-profyl-violet-light">
                    <step.icon className="size-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">{step.title}</h3>
                  <p className="mt-2 leading-7 text-white/55">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-20 lg:px-10 lg:py-28">
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              eyebrow="Application tracker"
              title="Your pipeline, always clear."
              description="See every application at a glance. Know exactly where you stand with every company."
            />
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {pipeline.map((column) => (
                <Card key={column.label}>
                  <CardContent>
                    <div className="mb-4 flex items-center gap-2 font-bold">
                      <span
                        className={cn("size-2 rounded-full", column.color)}
                      />
                      {column.label}
                      <span className="ml-auto text-sm text-muted-foreground">
                        {column.count}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {column.jobs.map(([role, company, date]) => (
                        <div
                          key={role}
                          className="rounded-lg border bg-background p-3"
                        >
                          <div className="font-medium">{role}</div>
                          <div className="text-sm text-muted-foreground">
                            {company} - {date}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white px-5 py-20 lg:px-10 lg:py-28">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <SectionHeader
                eyebrow="Analytics"
                title="Know when your resume gets noticed."
                description="See how many people viewed your resume, from where, and when. Real signal, no guessing."
              />
              <Button variant="brand" className="mt-8">
                Start tracking
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
            <div className="space-y-3">
              {analytics.map((item) => (
                <Card key={item.label}>
                  <CardContent className="flex items-center gap-4">
                    <ToneIcon icon={item.icon} tone={item.tone} />
                    <div>
                      <div className="text-2xl font-black">{item.value}</div>
                      <div className="text-sm text-muted-foreground">
                        {item.label}
                      </div>
                    </div>
                    {item.change ? (
                      <Badge variant="teal" className="ml-auto">
                        {item.change}
                      </Badge>
                    ) : null}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
        <section id="pricing" className="px-5 py-20 lg:px-10 lg:py-28">
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              eyebrow="Pricing"
              title="Simple, honest pricing."
              description="Start free. Upgrade when you are ready to go further."
            />
            <div className="mt-12 grid max-w-6xl gap-5 md:grid-cols-3">
              {pricing.map((plan) => (
                <Card
                  key={plan.tier}
                  className={cn(
                    "rounded-2xl",
                    plan.tier === "Pro" &&
                      "border-profyl-ink bg-profyl-ink text-white scale-105 shadow-xl",
                    plan.tier === "Enterprise" &&
                      "border-2 border-profyl-teal bg-linear-to-br from-gray-50 to-white shadow-lg",
                    plan.tier === "Free" && "border-gray-200",
                  )}
                >
                  <CardContent className="p-7">
                    <div
                      className={cn(
                        "mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground",
                        plan.tier === "Pro" && "text-white/45",
                        plan.tier === "Enterprise" &&
                          "text-profyl-teal font-bold",
                      )}
                    >
                      {plan.tier}
                      {plan.tier === "Enterprise" && (
                        <span className="ml-2 rounded-full bg-profyl-teal/10 px-2 py-0.5 text-xs text-profyl-teal">
                          Best for teams
                        </span>
                      )}
                    </div>
                    <div className="text-5xl font-black tracking-tight">
                      {plan.price}
                    </div>
                    <div
                      className={cn(
                        "mt-1 text-sm text-muted-foreground",
                        plan.tier === "Pro" && "text-white/45",
                        plan.tier === "Enterprise" && "text-gray-600",
                      )}
                    >
                      {plan.period}
                    </div>
                    <ul className="my-7 space-y-3">
                      {plan.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-center gap-2 text-sm"
                        >
                          <Check
                            className={cn(
                              "size-4",
                              plan.tier === "Enterprise"
                                ? "text-profyl-teal"
                                : "text-profyl-teal",
                            )}
                          />
                          <span
                            className={cn(
                              plan.tier === "Pro" && "text-white/80",
                              plan.tier === "Enterprise" && "text-gray-700",
                            )}
                          >
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      variant={plan.tier === "Pro" ? "brand" : "outline"}
                      className={cn(
                        "w-full",
                        plan.tier === "Enterprise" &&
                          "bg-profyl-teal text-white hover:bg-profyl-teal/90 border-profyl-teal",
                      )}
                    >
                      {plan.action}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="relative bg-profyl-ink px-5 py-20 text-center lg:px-10 lg:py-28">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_50%,rgb(108_99_255/0.22),transparent_70%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle,rgb(255_255_255/0.12)_1px,transparent_1px)] bg-size-[32px_32px] opacity-40 mask-[radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent)]" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-4xl font-black leading-tight tracking-tight text-white sm:text-6xl">
              Ready to take control of your career?
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-white/55">
              Join thousands of professionals who manage their entire job search
              from one place.
            </p>
            <Button variant="amber" size="xl" className="mt-9">
              Create your Profyl
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-5 bg-slate-900 px-5 py-10 lg:px-10">
        <Logo muted />
        <div className="flex flex-wrap gap-6">
          {["Features", "Pricing", "Privacy", "Terms"].map((label) => (
            <a
              key={label}
              href={label === "Pricing" ? "#pricing" : "#features"}
              className="text-sm text-white/35 transition hover:text-white/75"
            >
              {label}
            </a>
          ))}
        </div>
        <div className="text-sm text-white/25">
          © 2026 Profyl. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default Landing;
