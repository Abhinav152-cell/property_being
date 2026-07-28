import { MessageCircle } from "lucide-react";
import { SITE } from "@/lib/content";

export const WhatsAppFab = () => (
  <a
    href={`https://wa.me/${SITE.whatsapp}?text=Hi%20Property%20Being,%20I'd%20like%20to%20know%20more%20about%20your%20services.`}
    target="_blank"
    rel="noreferrer"
    data-testid="whatsapp-fab"
    className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3.5 text-white shadow-2xl shadow-black/40 transition-transform hover:scale-105"
    aria-label="Chat on WhatsApp"
  >
    <MessageCircle className="w-6 h-6" />
    <span className="hidden sm:inline text-sm font-semibold pr-1">Chat with us</span>
  </a>
);
