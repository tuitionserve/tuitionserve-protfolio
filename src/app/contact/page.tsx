import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import { ContactForm } from "@/components/public/contact/ContactForm";
import { WhatsAppButton } from "@/components/public/WhatsAppButton";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Tuition Serve — questions about finding a tutor, becoming a tutor, or anything else.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PublicHeader active="Contact Us" />
      <main className="flex-1 px-margin-mobile md:px-margin-desktop py-xxl max-w-max-width mx-auto w-full">
        <div className="max-w-2xl mx-auto flex flex-col gap-lg">
          <div>
            <p className="font-label-md text-label-md font-bold uppercase tracking-[0.14em] text-primary-container mb-2">
              We&rsquo;d love to hear from you
            </p>
            <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">Contact Us</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Have a question about finding a tutor, becoming a tutor, or anything else? Send us a message and
              our team will get back to you — or reach us directly at{" "}
              <a href="mailto:tuitionserve@gmail.com" className="text-primary-container font-medium">
                tuitionserve@gmail.com
              </a>{" "}
              /{" "}
              <a href="tel:+9779765269150" className="text-primary-container font-medium">
                +977 976-5269150
              </a>
              .
            </p>
          </div>
          <ContactForm />

          <div className="flex flex-col items-center gap-3 border-t border-surface-variant pt-lg text-center">
            <p className="font-body-sm text-body-sm text-on-surface-variant">Prefer to chat instead?</p>
            <WhatsAppButton message="Hi Tuition Serve, I have a question." />
          </div>

          <section
            aria-labelledby="contact-directory-heading"
            className="bg-surface-container-lowest border border-surface-variant rounded-2xl p-lg flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1">
              <h2 id="contact-directory-heading" className="font-headline-sm text-headline-sm text-on-surface">
                How Our Coordination Team Can Help
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Tuition Serve coordinates families, verified educators, and partner schools across Kathmandu,
                Lalitpur, Bhaktapur, Pokhara, Biratnagar, Bharatpur, Janakpur, Butwal, and municipalities nationwide.
                Every inquiry sent here is logged directly for admin follow-up.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
              <div className="bg-surface-container-low rounded-xl p-md flex flex-col gap-1.5">
                <h3 className="font-label-md text-label-md font-semibold text-on-surface">For Parents</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Questions about grade rates, matching timelines, or updating a submitted request? Submit a tutor
                  request directly via{" "}
                  <Link href="/request-tutor" className="text-primary-container font-medium hover:underline">
                    Find a Tutor
                  </Link>{" "}
                  or review the{" "}
                  <Link href="/rates" className="text-primary-container font-medium hover:underline">
                    Rate List
                  </Link>
                  .
                </p>
              </div>
              <div className="bg-surface-container-low rounded-xl p-md flex flex-col gap-1.5">
                <h3 className="font-label-md text-label-md font-semibold text-on-surface">For Tutors</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Need help with profile approval, CV checks, or placement terms? Browse live openings on{" "}
                  <Link href="/vacancies" className="text-primary-container font-medium hover:underline">
                    Open Vacancies
                  </Link>{" "}
                  and review our{" "}
                  <Link href="/charges-refund" className="text-primary-container font-medium hover:underline">
                    Charges &amp; Refund Policy
                  </Link>
                  .
                </p>
              </div>
              <div className="bg-surface-container-low rounded-xl p-md flex flex-col gap-1.5">
                <h3 className="font-label-md text-label-md font-semibold text-on-surface">For Schools</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Looking to hire full-time, part-time, or substitute subject faculty? Send institutional details
                  using our dedicated{" "}
                  <Link href="/for-schools" className="text-primary-container font-medium hover:underline">
                    For Schools form
                  </Link>
                  .
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
