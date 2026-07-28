import { Link } from "react-router-dom";
import { Home, Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { SITE, AREAS } from "@/lib/content";

export const Footer = () => {
  return (
    <footer className="bg-secondary/40 border-t border-white/10 mt-24" data-testid="main-footer">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid gap-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2.5 mb-5">
            <span className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground">
              <Home className="w-5 h-5" />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight">
              Property <span className="text-primary">Being</span>
            </span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Modern, tech-enabled property management for NRIs, landlords & busy professionals across {SITE.city}.
          </p>
        </div>

        <div>
          <h4 className="overline text-primary mb-5">Explore</h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li><Link to="/properties" className="hover:text-primary transition-colors" data-testid="footer-link-properties">Properties</Link></li>
            <li><Link to="/services" className="hover:text-primary transition-colors" data-testid="footer-link-services">Services</Link></li>
            <li><Link to="/about" className="hover:text-primary transition-colors" data-testid="footer-link-about">About Us</Link></li>
            <li><Link to="/list-property" className="hover:text-primary transition-colors" data-testid="footer-link-list">List Your Property</Link></li>
            <li><Link to="/contact" className="hover:text-primary transition-colors" data-testid="footer-link-contact">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="overline text-primary mb-5">Areas We Serve</h4>
          <ul className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm text-muted-foreground">
            {AREAS.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="overline text-primary mb-5">Get In Touch</h4>
          <ul className="space-y-4 text-sm text-muted-foreground">
            <li className="flex items-start gap-3">
              <Phone className="w-4 h-4 mt-0.5 text-primary shrink-0" />
              <a href={`tel:+91${SITE.phone}`} className="hover:text-primary transition-colors" data-testid="footer-phone">{SITE.phoneDisplay}</a>
            </li>
            <li className="flex items-start gap-3">
              <MessageCircle className="w-4 h-4 mt-0.5 text-primary shrink-0" />
              <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-primary transition-colors" data-testid="footer-whatsapp">WhatsApp Us</a>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="w-4 h-4 mt-0.5 text-primary shrink-0" />
              <a href={`mailto:${SITE.email}`} className="hover:text-primary transition-colors break-all" data-testid="footer-email">{SITE.email}</a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
              <span>{SITE.city}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Property Being. All rights reserved.</p>
          <Link to="/admin/login" className="hover:text-primary transition-colors" data-testid="footer-admin-link">Admin Login</Link>
        </div>
      </div>
    </footer>
  );
};
