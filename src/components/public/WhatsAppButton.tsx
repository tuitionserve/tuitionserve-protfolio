import { whatsappHref } from "@/lib/whatsapp";
import { WhatsappIcon } from "./SocialIcons";

/** Clean "Chat on WhatsApp" CTA — opens a real chat with a pre-filled message. */
export function WhatsAppButton({ message, className = "" }: { message: string; className?: string }) {
  return (
    <a
      href={whatsappHref(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#128C4A] px-5 py-3 font-label-md text-label-md font-semibold text-white shadow-sm transition-[background-color,box-shadow,transform] duration-150 hover:bg-[#0f763e] hover:shadow-md active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-surface ${className}`}
    >
      <WhatsappIcon className="h-5 w-5 shrink-0" />
      <span>Chat on WhatsApp</span>
    </a>
  );
}
