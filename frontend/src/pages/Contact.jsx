import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, Mail, MessageCircle, MapPin, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import api, { formatApiErrorDetail } from "@/lib/api";
import { SITE } from "@/lib/content";

const empty = { name: "", phone: "", email: "", property_type: "", message: "" };

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) {
      toast.error("Please provide your name and phone number.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/leads", { lead_type: "contact", ...form });
      setDone(true);
      setForm(empty);
      toast.success("Thanks! We'll get back to you shortly.");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Failed to send. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div data-testid="contact-page">
      <section className="relative pt-36 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="overline text-primary mb-4">Contact Us</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tighter max-w-3xl">Let's talk.</h1>
          <p className="mt-6 text-muted-foreground max-w-2xl">
            Have questions or ready to hand over your property to trusted hands?
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 grid lg:grid-cols-5 gap-12">
        <div className="lg:col-span-2 space-y-6">
          {[
            { icon: Phone, label: "Phone", value: SITE.phoneDisplay, href: `tel:+91${SITE.phone}`, testid: "contact-phone" },
            { icon: MessageCircle, label: "WhatsApp", value: "Chat with us", href: `https://wa.me/${SITE.whatsapp}`, testid: "contact-whatsapp" },
            { icon: Mail, label: "Email", value: SITE.email, href: `mailto:${SITE.email}`, testid: "contact-email" },
            { icon: MapPin, label: "Location", value: SITE.city, href: null, testid: "contact-location" },
          ].map((c) => (
            <div key={c.label} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-card p-6">
              <span className="inline-flex w-11 h-11 items-center justify-center rounded-xl bg-primary/15 text-primary shrink-0">
                <c.icon className="w-5 h-5" />
              </span>
              <div>
                <p className="overline text-muted-foreground mb-1">{c.label}</p>
                {c.href ? (
                  <a href={c.href} target="_blank" rel="noreferrer" data-testid={c.testid} className="font-medium hover:text-primary transition-colors break-all">{c.value}</a>
                ) : (
                  <p data-testid={c.testid} className="font-medium">{c.value}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-3">
          {done ? (
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} data-testid="contact-success" className="rounded-2xl border border-primary/30 bg-card p-12 text-center">
              <CheckCircle2 className="w-14 h-14 text-primary mx-auto mb-6" />
              <h3 className="font-display text-2xl font-semibold tracking-tight mb-3">Message received!</h3>
              <p className="text-muted-foreground">Our team will reach out to you soon. Thank you for contacting Property Being.</p>
              <button onClick={() => setDone(false)} data-testid="contact-send-another" className="mt-8 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold hover:bg-white/5 transition-colors">
                Send another message
              </button>
            </motion.div>
          ) : (
            <form onSubmit={submit} data-testid="contact-form" className="rounded-2xl border border-white/10 bg-card p-8 space-y-5">
              <Field label="Name" required>
                <input data-testid="contact-input-name" value={form.name} onChange={update("name")} className="input" placeholder="Your full name" />
              </Field>
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Phone" required>
                  <input data-testid="contact-input-phone" value={form.phone} onChange={update("phone")} className="input" placeholder="Phone number" />
                </Field>
                <Field label="Email">
                  <input data-testid="contact-input-email" type="email" value={form.email} onChange={update("email")} className="input" placeholder="you@example.com" />
                </Field>
              </div>
              <Field label="Property Type / Location">
                <input data-testid="contact-input-property" value={form.property_type} onChange={update("property_type")} className="input" placeholder="e.g. 2BHK, Vijay Nagar" />
              </Field>
              <Field label="Message">
                <textarea data-testid="contact-input-message" value={form.message} onChange={update("message")} rows={4} className="input resize-none" placeholder="How can we help?" />
              </Field>
              <button type="submit" disabled={submitting} data-testid="contact-submit-btn" className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/85 transition-colors disabled:opacity-60">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </section>

      <style>{`
        .input { width:100%; border-radius:0.75rem; background:hsl(217 32% 15%); border:1px solid hsl(217 32% 22%); padding:0.75rem 1rem; font-size:0.9rem; color:hsl(210 40% 98%); outline:none; transition:border-color .2s; }
        .input::placeholder { color:hsl(215 20% 55%); }
        .input:focus { border-color:hsl(38 40% 60%); }
      `}</style>
    </div>
  );
}

const Field = ({ label, required, children }) => (
  <label className="block">
    <span className="text-sm font-medium text-foreground/85">{label}{required && <span className="text-primary"> *</span>}</span>
    <div className="mt-2">{children}</div>
  </label>
);
