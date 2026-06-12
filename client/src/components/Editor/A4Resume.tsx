/* eslint-disable @typescript-eslint/no-explicit-any */

import { type Profile } from "@/api/services/profile.s";
import { useAuthStore } from "@/api/store/store";
import { type Experience } from "@/api/services/experience.s";
import { type Education } from "@/api/services/education.s";
import { type Project } from "@/api/services/projects.s";
import { type Certification } from "@/api/services/certs.s";

type ResumeForm = {
  name: string;
  slug: string;
  headline: string;
  summary_override: string;
  visibility: "PUBLIC" | "PRIVATE";
};

type A4Props = {
  profile?: Profile | null;
  form: ResumeForm;
  experience: Experience[];
  education: Education[];
  skillsByCategory: Record<string, any[]>;
  projects: Project[];
  certifications: Certification[];
};

function fmtDate(raw?: string | null): string {
  if (!raw) return "Present";
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function Section({
  title,
  children,
  S,
}: {
  title: string;
  children: React.ReactNode;
  S: Record<string, React.CSSProperties>;
}) {
  return (
    <div style={S.sectionWrap}>
      <p style={S.sectionTitle}>{title}</p>
      {children}
    </div>
  );
}

function A4Resume({
  profile,
  form,
  experience,
  education,
  skillsByCategory,
  projects,
  certifications,
}: A4Props) {
  const socials = (profile?.social_links ?? {}) as Record<string, string>;
  const name =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    "Your Name";

  const S: Record<string, React.CSSProperties> = {
    root: {
      width: "794px",
      minHeight: "1123px",
      backgroundColor: "#fff",
      padding: "48px 56px",
      fontFamily: "'Times New Roman', Georgia, serif",
      fontSize: "13px", // Increased from 11.5px
      lineHeight: "1.5",
      color: "#111",
    },
    header: {
      marginBottom: "28px", // Increased spacing
      textAlign: "center" as const,
    },
    h1: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "32px", // Increased from 28px
      fontWeight: "700",
      letterSpacing: "-0.5px",
      margin: "0 0 10px", // Increased bottom margin
      textTransform: "uppercase" as const,
    },
    headlineLocationRow: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "14px", // Increased from 13px
      color: "#333",
      margin: "0 0 12px", // Increased spacing
      letterSpacing: "0.3px",
    },
    contactRow: {
      display: "flex",
      justifyContent: "center",
      flexWrap: "wrap" as const,
      gap: "0 14px", // Increased gap
      fontSize: "12.5px", // Increased from 11px
      color: "#555",
      fontFamily: "'Arial', Helvetica, sans-serif",
      marginBottom: "6px", // Increased spacing
    },
    contactSep: { color: "#999" },
    link: {
      color: "#555",
      textDecoration: "none",
      borderBottom: "0.5px solid #ddd",
    },
    rule: {
      border: "none",
      borderTop: "1.5px solid #111", // Slightly thicker
      margin: "18px 0 0", // Increased margin
      width: "100%",
    },
    sectionWrap: { marginTop: "22px" }, // Increased spacing
    sectionTitle: {
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "13px", // Increased from 11px
      fontWeight: "700",
      textTransform: "uppercase" as const,
      letterSpacing: "1.2px",
      margin: "0 0 10px", // Increased margin
      paddingBottom: "5px", // Increased padding
      borderBottom: "0.8px solid #aaa",
    },
    entryWrap: { marginBottom: "16px" }, // Increased spacing
    entryHead: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      fontFamily: "'Arial', Helvetica, sans-serif",
      marginBottom: "4px", // Increased spacing
    },
    entryTitle: {
      fontWeight: "700",
      fontSize: "14px", // Increased from 12px
      letterSpacing: "0.2px",
    },
    entryDate: {
      fontSize: "12px", // Increased from 10.5px
      color: "#555",
      whiteSpace: "nowrap" as const,
      marginLeft: "12px",
    },
    entrySub: {
      fontStyle: "italic" as const,
      fontSize: "12.5px", // Increased from 11px
      color: "#444",
      margin: "4px 0 8px", // Increased spacing
    },
    entryBody: { margin: "8px 0 0", color: "#222", lineHeight: "1.5" }, // Increased margin
    bulletItem: {
      display: "flex",
      gap: "10px", // Increased gap
      margin: "5px 0", // Increased margin
      lineHeight: "1.5",
    },
    bullet: {
      flexShrink: 0,
      marginTop: "0px",
      color: "#444",
      fontSize: "12px", // Increased from 11px
    },
    skillLine: {
      margin: "6px 0 0",
      lineHeight: "1.6",
      fontSize: "12.5px", // Increased from 11px
    },
    certItem: {
      margin: "6px 0", // Increased margin
      fontFamily: "'Arial', Helvetica, sans-serif",
      fontSize: "12.5px", // Increased from 11px
      lineHeight: "1.5",
    },
  };

  // Helper function to render bullet points from description
  const renderBulletPoints = (description: string) => {
    if (!description) return null;

    // Split by newlines and filter out empty lines
    const lines = description.split(/\r?\n/).filter((line) => line.trim());

    return (
      <div style={{ margin: "8px 0 0" }}>
        {" "}
        {lines.map((line, idx) => {
          // Remove leading dash or bullet if present
          const cleanLine = line.replace(/^[-•]\s*/, "").trim();
          if (!cleanLine) return null;

          return (
            <div key={idx} style={S.bulletItem}>
              <span style={S.bullet}>•</span>
              <span style={{ flex: 1 }}>{cleanLine}</span>
            </div>
          );
        })}
      </div>
    );
  };

  // Build contact items
  const user = useAuthStore((state) => state.user);
  const userEmail = user?.email;

  // Headline and location (same line with | separator)
  const headlineLocation = [form.headline, profile?.location]
    .filter(Boolean)
    .join(" | ");

  // Email and phone
  const emailPhone = [userEmail, profile?.phone].filter(Boolean).join(" | ");

  // Clickable links
  const links: { url: string; label: string }[] = [];
  if (socials.github) {
    const url = socials.github;
    links.push({
      url,
      label: url.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    });
  }
  if (socials.linkedin) {
    const url = socials.linkedin;
    links.push({
      url,
      label: url.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    });
  }
  if (socials.website) {
    const url = socials.website;
    links.push({
      url,
      label: url.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    });
  }

  return (
    <div id="resume-a4" style={S.root}>
      {/* ── HEADER (CENTERED) ── */}
      <header style={S.header}>
        <h1 style={S.h1}>{name}</h1>

        {/* Headline | Location */}
        {headlineLocation && (
          <div style={S.headlineLocationRow}>{headlineLocation}</div>
        )}

        {/* Email | Phone */}
        {emailPhone && (
          <div style={S.contactRow}>
            <span>{emailPhone}</span>
          </div>
        )}

        {/* Clickable Links */}
        {links.length > 0 && (
          <div style={{ ...S.contactRow, marginTop: "4px" }}>
            {links.map((link, i) => (
              <span
                key={i}
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                {i > 0 && <span style={S.contactSep}>|</span>}
                <a
                  href={link.url}
                  style={S.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label}
                </a>
              </span>
            ))}
          </div>
        )}
      </header>

      {/* ── CAREER OBJECTIVE ── */}
      {(form.summary_override || profile?.bio) && (
        <Section title="Career Objective" S={S}>
          <p style={{ margin: "6px 0 0", lineHeight: "1.5" }}>
            {" "}
            {form.summary_override || profile?.bio}
          </p>
        </Section>
      )}

      {/* ── SKILLS ── */}
      {Object.keys(skillsByCategory).length > 0 && (
        <Section title="Skills" S={S}>
          {Object.entries(skillsByCategory).map(([category, skills]) => (
            <div key={category} style={{ marginBottom: "10px" }}>
              {" "}
              <p
                style={{
                  ...S.skillLine,
                  fontWeight: "600",
                  marginBottom: "5px", // Increased margin
                  fontSize: "12.5px", // Consistent sizing
                }}
              >
                {category}
              </p>
              <p style={S.skillLine}>
                {skills
                  .map((s: any) => s.skillDetails?.name || "Unknown")
                  .join(", ")}{" "}
                {/* Changed from "  •  " to ", " */}
              </p>
            </div>
          ))}
        </Section>
      )}

      {/* ── EDUCATION ── */}
      {education.length > 0 && (
        <Section title="Education" S={S}>
          {education.map((edu: Education) => (
            <div key={edu.id} style={S.entryWrap}>
              <div style={S.entryHead}>
                <span style={S.entryTitle}>{edu.institution}</span>
                <span style={S.entryDate}>
                  {fmtDate(edu.start_date)} – {fmtDate(edu.end_date)}
                </span>
              </div>
              {(edu.degree || edu.field_of_study) && (
                <p style={S.entrySub}>
                  {[edu.degree, edu.field_of_study]
                    .filter(Boolean)
                    .join(" in ")}
                </p>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* ── EXPERIENCE ── */}
      {experience.length > 0 && (
        <Section title="Experience" S={S}>
          {experience.map((exp: Experience) => (
            <div key={exp.id} style={S.entryWrap}>
              <div style={S.entryHead}>
                <span style={S.entryTitle}>{exp.position}</span>
                <span style={S.entryDate}>
                  {fmtDate(exp.start_date)} – {fmtDate(exp.end_date)}
                </span>
              </div>
              <p style={S.entrySub}>{exp.company_name}</p>
              {exp.description && renderBulletPoints(exp.description)}
            </div>
          ))}
        </Section>
      )}

      {/* ── PROJECTS ── */}
      {projects.length > 0 && (
        <Section title="Projects" S={S}>
          {projects.map((proj: Project) => (
            <div key={proj.id} style={S.entryWrap}>
              <div style={S.entryHead}>
                <span style={S.entryTitle}>{proj.title}</span>
                <span style={S.entryDate}>
                  {[proj.live_url && "Live", proj.github_url && "Code"]
                    .filter(Boolean)
                    .join("  •  ")}
                </span>
              </div>
              {proj.description && (
                <div style={S.entryBody}>{proj.description}</div>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* ── CERTIFICATIONS ── */}
      {certifications.length > 0 && (
        <Section title="Awards and Certificates" S={S}>
          {certifications.map((cert: Certification) => (
            <p key={cert.id} style={S.certItem}>
              • {cert.title}
              {cert.issuer && ` – ${cert.issuer}`}
              {cert.issue_date && `, ${fmtDate(cert.issue_date)}`}
            </p>
          ))}
        </Section>
      )}
    </div>
  );
}

export { A4Resume, Section };
