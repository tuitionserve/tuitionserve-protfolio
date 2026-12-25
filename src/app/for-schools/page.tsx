import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import { SchoolContactForm } from "@/components/public/contact/SchoolContactForm";
import { WhatsAppButton } from "@/components/public/WhatsAppButton";

export const metadata: Metadata = {
  title: "For Schools & Institutions",
  description: "Partner with Tuition Serve to source qualified teachers and educational professionals for your school.",
  alternates: { canonical: "/for-schools" },
};

export default function ForSchoolsPage() {
  return (
    <>
      <PublicHeader active="For Schools" />
      <main className="flex-1 px-margin-mobile md:px-margin-desktop py-xxl max-w-max-width mx-auto w-full">
        <div className="max-w-2xl mx-auto flex flex-col gap-lg">
          <div>
            <p className="font-label-md text-label-md font-bold uppercase tracking-[0.14em] text-primary-container mb-2">
              School &amp; institution partnerships
            </p>
            <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">For Schools</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              Need qualified subject teachers, lab instructors, or academic coordinators for your school or +2
              college in Nepal? Share your institutional requirements below and our branch partnerships team will
              shortlist credential-verified educators matching your curriculum and schedule.
            </p>
          </div>
          <SchoolContactForm />

          <section
            aria-labelledby="school-partnership-heading"
            className="bg-surface-container-lowest border border-surface-variant rounded-2xl p-lg flex flex-col gap-4 mt-2"
          >
            <h2 id="school-partnership-heading" className="font-headline-sm text-headline-sm text-on-surface">
              How School Teacher Placement Works
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              Tuition Serve supports pre-schools, Montessori academies, secondary schools (NEB and CBSE), +2
              colleges, and international programs (Cambridge IGCSE, AS/A-Level, and IB) with full-time,
              part-time, and substitute teaching talent across Kathmandu Valley, Pokhara, Biratnagar, Bharatpur,
              Janakpur, Butwal, and major municipal hubs.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
              <div className="bg-surface-container-low rounded-xl p-md flex flex-col gap-1.5">
                <h3 className="font-label-md text-label-md font-semibold text-on-surface">
                  1. Verified Academic Screening
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Every applicant profile and uploaded CV is checked by Tuition Serve coordinators for degree
                  relevance, subject specialization, and prior classroom or board-exam teaching experience before
                  recommendation.
                </p>
              </div>
              <div className="bg-surface-container-low rounded-xl p-md flex flex-col gap-1.5">
                <h3 className="font-label-md text-label-md font-semibold text-on-surface">
                  2. Coordinated Demo &amp; Hiring
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Once our team confirms your timetable, grade range, and salary terms, verified openings are
                  matched against our educator pool and listed under{" "}
                  <Link href="/vacancies?type=SCHOOL" className="text-primary-container font-medium hover:underline">
                    School Vacancies
                  </Link>{" "}
                  while keeping direct administrative contacts organized through your assigned coordinator.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-surface-variant font-label-md text-label-md">
              <Link href="/courses" className="text-primary-container hover:underline">
                Supported Courses &amp; Boards →
              </Link>
              <Link href="/about" className="text-primary-container hover:underline">
                About Our Verification Process →
              </Link>
              <Link href="/contact" className="text-primary-container hover:underline">
                Direct Contact Channels →
              </Link>
            </div>
          </section>

          <div className="flex flex-col items-center gap-3 border-t border-surface-variant pt-lg text-center">
            <p className="font-body-sm text-body-sm text-on-surface-variant">Prefer to chat instead?</p>
            <WhatsAppButton message="Hi Tuition Serve, I'm reaching out on behalf of a school about a teacher partnership." />
          </div>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
