import type { Metadata } from "next";
import Link from "next/link";
import { GRADES, SUBJECTS } from "@/lib/catalog";
import { StaticPageLayout } from "@/components/public/StaticPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Home Tuition Courses, Subjects & Curricula",
  description:
    "Explore one-on-one home tuition support across Pre-Primary, Basic Level, SEE (Grade 10), +2 (NEB), CBSE, IB, Cambridge IGCSE, A-Level, and Bachelor programs.",
  alternates: { canonical: "/courses" },
};

const LEVEL_TRACKS = [
  {
    name: "Pre-Primary & Early Childhood (PG – UKG)",
    grades: "Play Group, Nursery, LKG, UKG",
    focus:
      "Phonics, early numeracy, handwriting habits, reading readiness, and gentle daily homework support at home.",
  },
  {
    name: "Primary & Basic Level (Grades 1 – 8)",
    grades: "Grade 1 through Grade 8 (BLE preparation)",
    focus:
      "Strong foundations in Mathematics, Science, English grammar and writing, Nepali, Social Studies, and Computer Science.",
  },
  {
    name: "Secondary & SEE Preparation (Grades 9 – 10)",
    grades: "Grade 9 and Grade 10",
    focus:
      "Focused preparation for Compulsory Mathematics, Optional Mathematics, Science, English, Accounts, and past-paper practice for SEE board exams.",
  },
  {
    name: "Higher Secondary / +2 (Grades 11 – 12)",
    grades: "NEB Science, Management, and Humanities",
    focus:
      "Concept clarity, numerical problem-solving, and exam strategy across Physics, Chemistry, Biology, Mathematics, Accountancy, Economics, and English.",
  },
  {
    name: "Bachelor Level & Academic Support",
    grades: "Undergraduate foundational courses",
    focus:
      "Subject-specific one-on-one guidance in university Mathematics, Accounting, Economics, Computing, and academic writing.",
  },
] as const;

const CURRICULA = [
  {
    title: "NEB / National Curriculum",
    summary:
      "Full coverage from Pre-Primary through SEE (Grade 10) and +2 (Grades 11–12) following CDC and National Examinations Board syllabi.",
  },
  {
    title: "CBSE Curriculum",
    summary:
      "Structured NCERT-aligned home tuition from primary classes up to Class 10 and Class 12 board preparation.",
  },
  {
    title: "IB (PYP, MYP & Diploma Programme)",
    summary:
      "Concept-driven tutoring tailored to inquiry-based learning, internal assessments (IAs), and IB DP subject depth.",
  },
  {
    title: "Cambridge International, IGCSE & A-Level",
    summary:
      "Targeted coaching for Cambridge Primary, Lower Secondary, IGCSE / O-Level, AS Level, and A2 Level, plus Edexcel (British Curriculum).",
  },
] as const;

const SPECIFIC_SUBJECTS = SUBJECTS.filter((s) => s.id !== "all-subjects");

export default function CoursesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Courses & Subjects", path: "/courses" },
        ])}
      />
      <StaticPageLayout
        active="Courses"
        title="Home Tuition Courses & Subjects"
        subtitle="Personalized one-on-one home tutoring across Nepal for national and international school curricula."
      >
        <p>
          Tuition Serve focuses on personalized in-home tutoring matched to your child&rsquo;s grade level,
          school curriculum, and preferred study schedule. Every request is reviewed by our coordination team
          before verified tutors apply and get assigned.
        </p>

        <section aria-labelledby="levels-heading" className="space-y-4">
          <h2 id="levels-heading">Academic Levels Covered</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {LEVEL_TRACKS.map((track) => (
              <article
                key={track.name}
                className="rounded-xl border border-surface-variant bg-surface-container-lowest p-4 flex flex-col gap-2"
              >
                <h3 className="font-label-lg text-label-lg text-on-surface">{track.name}</h3>
                <p className="font-label-md text-xs text-primary">{track.grades}</p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{track.focus}</p>
              </article>
            ))}
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Supported grade levels ({GRADES.length} total):{" "}
            {GRADES.map((g) => g.label).join(" · ")}.
          </p>
        </section>

        <section aria-labelledby="curricula-heading" className="space-y-4">
          <h2 id="curricula-heading">Supported School Curricula &amp; Boards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CURRICULA.map((item) => (
              <article
                key={item.title}
                className="rounded-xl border border-surface-variant bg-surface-container-lowest p-4 flex flex-col gap-1.5"
              >
                <h3 className="font-label-lg text-label-lg text-on-surface">{item.title}</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{item.summary}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="subjects-heading" className="space-y-3">
          <h2 id="subjects-heading">Core Subjects Taught</h2>
          <p>
            Parents can request all-subject daily homework guidance (ideal for early grades) or specialized
            subject coaching in higher classes:
          </p>
          <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2 list-none! pl-0!">
            {SPECIFIC_SUBJECTS.map((subject) => (
              <li
                key={subject.id}
                className="rounded-lg border border-surface-variant bg-surface-container-lowest px-3 py-2 font-label-md text-label-md text-on-surface"
              >
                {subject.label}
              </li>
            ))}
          </ul>
          <p>
            Need a subject not listed above, such as Optional Mathematics, Business Studies, or Spoken English?
            You can type custom subjects directly when submitting a tutor request.
          </p>
        </section>

        <section aria-labelledby="how-it-works-heading" className="space-y-3">
          <h2 id="how-it-works-heading">How Placement Works</h2>
          <ul>
            <li>
              <strong>Submit requirements:</strong> Share student grade, subjects, school board, preferred tutor
              gender, and preferred study schedule with no parent account required.
            </li>
            <li>
              <strong>Admin review &amp; matching:</strong> Our local team verifies your details while keeping your
              exact home address private until a verified tutor is finalized.
            </li>
            <li>
              <strong>Transparent rate ranges:</strong> Review estimated monthly tuition rates by grade and
              curriculum on our{" "}
              <Link href="/rates" className="text-primary underline underline-offset-2">
                Home Tuition Rate List
              </Link>
              .
            </li>
          </ul>
        </section>

        <section
          aria-labelledby="courses-cta-heading"
          className="rounded-2xl border border-primary-container/30 bg-primary-container/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <h2 id="courses-cta-heading" className="mt-0! text-on-surface">
              Ready to Start One-on-One Home Tuition?
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Request a verified tutor in minutes, or browse open teaching opportunities.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/request-tutor"
              className="rounded-lg bg-primary-container text-on-primary px-4 py-2.5 font-label-md text-label-md hover:opacity-95 transition-opacity"
            >
              Request a Tutor
            </Link>
            <Link
              href="/vacancies"
              className="rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface px-4 py-2.5 font-label-md text-label-md hover:border-primary transition-colors"
            >
              View Open Vacancies
            </Link>
          </div>
        </section>
      </StaticPageLayout>
    </>
  );
}
