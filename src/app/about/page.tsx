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
        Tuition Serve (powered by Next Aspire) is an education coordination service that connects
        parents, students, and schools across Nepal with vetted, qualified teachers. Instead of
        operating an unmoderated open directory where anyone can cold-call families, every tuition
        requirement and every tutor profile is reviewed personally by our coordination team.
      </p>
      <p>
        From Kathmandu Valley (Kathmandu, Lalitpur, and Bhaktapur) to Pokhara, Janakpur,
        Biratnagar, Bharatpur, Butwal, and regional municipalities nationwide, our branch-based
        coordination model ensures local understanding of school curricula, neighborhood travel
        distances, and fair monthly fee expectations.
      </p>

      <h2>How Our Matching Process Works</h2>
      <ul>
        <li>
          <strong>1. Parent or school submission:</strong> Families submit their child&rsquo;s
          grade, subjects, school board, preferred study schedule, and locality through our{" "}
          <Link href="/request-tutor" className="text-primary-container font-medium underline">
            Request a Tutor
          </Link>{" "}
          form without needing an account. Partner schools can also request staffing via{" "}
          <Link href="/for-schools" className="text-primary-container font-medium underline">
            For Schools
          </Link>
          .
        </li>
        <li>
          <strong>2. Request verification &amp; privacy protection:</strong> Our coordination team
          confirms the request before publishing it to{" "}
          <Link href="/vacancies" className="text-primary-container font-medium underline">
            Open Vacancies
          </Link>
          . Exact home addresses and family phone numbers are kept strictly private and are only
          shared with the single verified tutor selected for the assignment.
        </li>
        <li>
          <strong>3. Credential-checked tutors:</strong> Every tutor registers with academic
          qualifications, subject expertise, expected monthly fee, and an up-to-date CV. Admin
          reviewers verify documents before allowing applications.
        </li>
        <li>
          <strong>4. Demo classes &amp; transparent placement terms:</strong> Families and tutors
          can evaluate fit during the demo period, and tutors are protected by clear placement and
          7-day post-joining refund rules detailed in our{" "}
          <Link href="/charges-refund" className="text-primary-container font-medium underline">
            Charges &amp; Refund Policy
          </Link>
          .
        </li>
      </ul>

      <h2>Curricula, Subjects &amp; Rate Transparency</h2>
      <p>
        We support one-on-one home tuition from Pre-Primary (PG, Nursery, LKG, UKG) through
        Grade 10 (SEE), +2 (Science, Management, and Humanities), and Bachelor-level coursework
        across NEB, CBSE, IB, and Cambridge International (IGCSE / O-Level / AS &amp; A-Level)
        syllabi. Families and tutors can review benchmark monthly rates anytime on our{" "}
        <Link href="/rates" className="text-primary-container font-medium underline">
          Home Tuition Rate List
        </Link>{" "}
        or explore study strategies in our{" "}
        <Link href="/blog" className="text-primary-container font-medium underline">
          Blog &amp; Learning Guides
        </Link>
        .
      </p>

      <h2>Get in Touch</h2>
      <p>
        Have questions about finding a home tutor, joining as a verified educator, or partnering
        with your school? Reach our team anytime via our{" "}
        <Link href="/contact" className="text-primary-container font-medium underline">
          Contact page
        </Link>
        , by email at{" "}
        <a href="mailto:tuitionserve@gmail.com" className="text-primary-container font-medium underline">
          tuitionserve@gmail.com
        </a>
        , or on WhatsApp / phone at{" "}
        <a href="tel:+9779765269150" className="text-primary-container font-medium underline">
          +977 976-526-9150
        </a>
        .
      </p>
    </StaticPageLayout>
  );
}
