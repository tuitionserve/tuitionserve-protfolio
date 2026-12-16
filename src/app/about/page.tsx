import type { Metadata } from "next";
import Link from "next/link";
import { StaticPageLayout } from "@/components/public/StaticPageLayout";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how Tuition Serve connects families and schools across Nepal with credential-verified home tutors and subject teachers.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <StaticPageLayout
      active="About Us"
      title="About Tuition Serve"
      subtitle="Admin-reviewed home tuition and school teacher placement across Nepal"
    >
      <p>
        Tuition Serve is a Nepal-focused education coordination platform built to connect
        families, students, and partner schools with qualified, credential-verified home
        tutors and subject teachers. Finding trustworthy one-on-one academic support is often
        left to informal word of mouth or unmoderated classified listings, which creates safety,
        privacy, and quality risks for both households and educators. Tuition Serve solves that
        by keeping trained coordinators in the loop at every stage.
      </p>
      <p>
        From Kathmandu Valley (Kathmandu, Lalitpur, and Bhaktapur) to Pokhara, Biratnagar,
        Janakpur, Bharatpur, Butwal, Dharan, Hetauda, and municipalities across all seven
        provinces of Nepal, our branch-based network helps match students with educators who
        understand local school expectations, exam timelines, and daily commute feasibility.
      </p>

      <h2>Why Admin-Reviewed Matching Matters</h2>
      <p>
        Unlike open directories where anyone can message parents directly or list unverified
        credentials, Tuition Serve follows a structured vetting workflow before an introduction
        ever happens:
      </p>
      <ul>
        <li>
          <strong>1. Requirement submission:</strong> Parents submit their student&rsquo;s class,
          subjects, curriculum board, preferred schedule, salary budget, and location through{" "}
          <Link href="/request-tutor" className="text-primary-container font-medium underline">
            Request a Tutor
          </Link>{" "}
          with no account needed. Schools seeking faculty can submit staffing needs through{" "}
          <Link href="/for-schools" className="text-primary-container font-medium underline">
            For Schools
          </Link>
          .
        </li>
        <li>
          <strong>2. Screening &amp; strict home-address privacy:</strong> Our coordination team
          confirms details with the parent before publishing the anonymized requirement on{" "}
          <Link href="/vacancies" className="text-primary-container font-medium underline">
            Open Vacancies
          </Link>
          . Exact street addresses, apartment numbers, and family phone numbers are never shown
          publicly or to browsing tutors — only the general locality/area is displayed until a
          single tutor is officially selected.
        </li>
        <li>
          <strong>3. Verified tutor profiles &amp; CVs:</strong> Educators create complete profiles
          documenting academic degrees, teaching experience, preferred municipalities/wards, and
          an uploaded CV. Our review team checks every tutor profile before enabling vacancy
          applications, and changes to core verified details require admin review.
        </li>
        <li>
          <strong>4. Matched selection, demo classes &amp; 7-day protection:</strong> Coordinators
          shortlist and assign the strongest candidate for each family or school. Families can
          confirm compatibility during initial demo sessions, and tutors receive transparent
          placement terms including refund eligibility within seven (7) days of joining as
          explained in our{" "}
          <Link href="/charges-refund" className="text-primary-container font-medium underline">
            Charges &amp; Refund Policy
          </Link>
          .
        </li>
      </ul>

      <h2>Curricula, Subjects &amp; Grade Levels Supported</h2>
      <p>
        We coordinate instruction across core school foundations, national board exams, and
        international programs:
      </p>
      <ul>
        <li>
          <strong>Pre-Primary &amp; Primary (PG, Nursery, LKG, UKG, Grades 1–5):</strong>{" "}
          Early literacy, numeracy, handwriting, reading confidence, and structured homework
          routines.
        </li>
        <li>
          <strong>Lower Secondary &amp; SEE Preparation (Grades 6–10):</strong> Targeted support
          in Mathematics, Optional Mathematics, Science, English, Nepali, Computer Science, and
          Accountancy, including board-exam pacing and past-paper revision.
        </li>
        <li>
          <strong>Plus Two (+2) &amp; Undergraduate:</strong> Subject-specialist coaching in
          Grade 11 and 12 Science (Physics, Chemistry, Biology, Mathematics), Management
          (Accountancy, Economics, Business Studies), Humanities, and Bachelor-level coursework.
        </li>
        <li>
          <strong>National &amp; International Boards:</strong> Tailored academic guidance across
          NEB, CBSE, IB, and Cambridge International (IGCSE / O-Level / AS &amp; A-Level)
          syllabi, plus academic study guides published in our{" "}
          <Link href="/blog" className="text-primary-container font-medium underline">
            Blog &amp; Learning Guides
          </Link>
          .
        </li>
      </ul>

      <h2>Fair Rates &amp; Respect for Educators</h2>
      <p>
        Quality home tuition depends on fair, transparent expectations for both families and
        teachers. Published benchmark fee ranges are openly visible on our{" "}
        <Link href="/rates" className="text-primary-container font-medium underline">
          Home Tuition Rate List
        </Link>
        , while monthly tuition fees are settled directly between Parents and Tutors without
        unexpected platform markups. Verified teachers manage applications, receive coordinator
        updates, and communicate directly with our admin team inside their tutor portal.
      </p>

      <h2>Contact &amp; Support</h2>
      <p>
        Have questions about requesting a tutor, registering as an educator, partnering with
        your school, or reviewing an ongoing placement? Reach our coordination team via our{" "}
        <Link href="/contact" className="text-primary-container font-medium underline">
          Contact page
        </Link>
        , email us at{" "}
        <a href="mailto:tuitionserve@gmail.com" className="text-primary-container font-medium underline">
          tuitionserve@gmail.com
        </a>
        , or call / message us on WhatsApp at{" "}
        <a href="tel:+9779765269150" className="text-primary-container font-medium underline">
          +977 976-526-9150
        </a>{" "}
        (Sunday to Friday, 9:00 AM – 6:00 PM NPT).
      </p>
    </StaticPageLayout>
  );
}
