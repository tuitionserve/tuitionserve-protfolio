import Image from "next/image";
import Link from "next/link";
import { whatsappHref } from "@/lib/whatsapp";
import { FacebookIcon, InstagramIcon, WhatsappIcon } from "./SocialIcons";

// Only render Facebook/Instagram links when real URLs are provided in env,
// avoiding dead "#" tabs in production.
const SOCIAL_LINKS = [
  ...(process.env.NEXT_PUBLIC_FACEBOOK_URL
    ? [{ label: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK_URL, Icon: FacebookIcon }]
    : []),
  ...(process.env.NEXT_PUBLIC_INSTAGRAM_URL
    ? [{ label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL, Icon: InstagramIcon }]
    : []),
  {
    label: "WhatsApp",
    href: whatsappHref("Hi Tuition Serve, I have a question."),
    Icon: WhatsappIcon,
  },
];

const headingClass =
  "font-label-md text-label-md uppercase tracking-[0.08em] text-on-secondary-fixed font-semibold mb-1";

const linkClass =
  "font-body-sm text-body-sm text-on-secondary-fixed-variant opacity-80 hover:opacity-100 hover:text-primary transition-colors";

const FOOTER_COLUMNS = [
  {
    heading: "Tuition & Services",
    links: [
      { label: "Find a Tutor", href: "/request-tutor" },
      { label: "Open Vacancies", href: "/vacancies" },
      { label: "Become a Tutor", href: "/register" },
      { label: "For Schools", href: "/for-schools" },
      { label: "Tuition Rates", href: "/rates" },
    ],
  },
  {
    heading: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "About Us", href: "/about" },
      { label: "Courses & Boards", href: "/courses" },
      { label: "Blog & Guides", href: "/blog" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
  {
    heading: "Legal & Policies",
    links: [
      { label: "Charges & Refund Policy", href: "/charges-refund" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms of Service", href: "/terms-of-service" },
      { label: "HTML Sitemap", href: "/sitemap" },
    ],
  },
] as const;

export function PublicFooter() {
  return (
    <footer aria-label="Site footer" className="bg-secondary-fixed mt-auto">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter w-full px-margin-mobile md:px-margin-desktop py-xxl max-w-max-width mx-auto">
        <div className="flex flex-col items-start gap-4 md:col-span-1">
          <Link href="/" className="inline-flex items-center self-start shrink-0">
            <Image
              src="/images/logo.svg"
              alt="Tuition Serve"
              width={144}
              height={36}
              className="h-8 w-[128px] md:h-9 md:w-[144px]"
            />
          </Link>
          <p className="font-body-sm text-body-sm text-on-secondary-fixed-variant">
            Admin-reviewed home tuition and school educator placement across Nepal.
          </p>
          <p className="font-body-sm text-xs text-on-secondary-fixed-variant opacity-80">
            © {new Date().getFullYear()} Tuition Serve. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="text-on-secondary-fixed-variant opacity-80 hover:opacity-100 hover:text-primary transition-colors"
              >
                <Icon className="w-5 h-5" />
              </a>
            ))}
          </div>
        </div>

        {FOOTER_COLUMNS.map((col) => (
          <nav key={col.heading} aria-label={col.heading} className="flex flex-col gap-2">
            <h2 className={headingClass}>{col.heading}</h2>
            {col.links.map((item) => (
              <Link key={item.href} href={item.href} className={linkClass}>
                {item.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
    </footer>
  );
}
