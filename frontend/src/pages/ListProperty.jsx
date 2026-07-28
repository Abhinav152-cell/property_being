import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import api, { formatApiErrorDetail } from "@/lib/api";

const empty = {
  name: "",
  phone: "",
  property_address: "",
  property_type: "Residential",
  purpose: "Rent",
  message: "",
};

export default function ListProperty() {
  const [form, setForm] = useState(empty);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setVal = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.property_address) {
      toast.error("Please fill name, phone and property address.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/leads", { lead_type: "listing", ...form });
      setDone(true);
      setForm(empty);
      toast.success("Received! Our team will contact you within 24 hours.");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Failed to submit. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div data-testid="list-property-page">
      <section className="relative pt-36 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="overline text-primary mb-4">List Your Property</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tighter max-w-3xl">
            Ready to rent or sell? Leave the management to us.
          </h1>
          <p className="mt-6 text-muted-foreground max-w-2xl">
            Fill out the form below and our team will get in touch within 24 hours.
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-5 sm:px-8 py-20">
        {done ? (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} data-testid="list-success" className="rounded-2xl border border-primary/30 bg-card p-12 text-center">
            <CheckCircle2 className="w-14 h-14 text-primary mx-auto mb-6" />
            <h3 className="font-display text-2xl font-semibold tracking-tight mb-3">Property submitted!</h3>
            <p className="text-muted-foreground">Thank you. Our team will reach out within 24 hours to discuss the next steps.</p>
            <button onClick={() => setDone(false)} data-testid="list-add-another" className="mt-8 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold hover:bg-white/5 transition-colors">
              Submit another property
            </button>
          </motion.div>
        ) : (
          <form onSubmit={submit} data-testid="list-property-form" className="rounded-2xl border border-white/10 bg-card p-8 space-y-6">
            <Field label="Name" required>
              <input data-testid="list-input-name" value={form.name} onChange={update("name")} className="input" placeholder="Your full name" />
            </Field>
            <Field label="Phone Number" required>
              <input data-testid="list-input-phone" value={form.phone} onChange={update("phone")} className="input" placeholder="Phone / WhatsApp" />
            </Field>
            <Field label="Property Address" required>
              <input data-testid="list-input-address" value={form.property_address} onChange={update("property_address")} className="input" placeholder="Full property address, area" />
            </Field>

            <div>
              <span className="text-sm font-medium text-foreground/85">Type</span>
              <div className="mt-2 flex gap-3">
                {["Residential", "Commercial"].map((t) => (
                  <button key={t} type="button" onClick={() => setVal("property_type", t)} data-testid={`list-type-${t.toLowerCase()}`} className={`flex-1 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${form.property_type === t ? "border-primary bg-primary/10 text-primary" : "border-white/10 bg-secondary/40 text-foreground/70 hover:border-primary/40"}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-sm font-medium text-foreground/85">Purpose</span>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {["Rent", "Sell", "Management"].map((t) => (
                  <button key={t} type="button" onClick={() => setVal("purpose", t)} data-testid={`list-purpose-${t.toLowerCase()}`} className={`rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${form.purpose === t ? "border-primary bg-primary/10 text-primary" : "border-white/10 bg-secondary/40 text-foreground/70 hover:border-primary/40"}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <Field label="Comments / Requests">
              <textarea data-testid="list-input-message" value={form.message} onChange={update("message")} rows={4} className="input resize-none" placeholder="Anything we should know about your property?" />
            </Field>

            <button type="submit" disabled={submitting} data-testid="list-submit-btn" className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/85 transition-colors disabled:opacity-60">
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? "Submitting..." : "Submit Property"}
            </button>

            <div className="flex items-start gap-3 rounded-xl bg-secondary/40 border border-white/10 p-4 text-sm text-muted-foreground" data-testid="list-privacy">
              <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p><span className="text-foreground font-medium">Privacy Promise. </span>We value your privacy. Your details will only be used to assist with your property needs.</p>
            </div>
          </form>
        )}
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
