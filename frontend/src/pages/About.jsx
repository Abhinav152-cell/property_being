import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Target, Eye, ArrowRight } from "lucide-react";
import { WHY_CHOOSE } from "@/lib/content";

const PageHeader = ({ overline, title, sub }) => (
  <section className="relative pt-36 pb-16 border-b border-white/10">
    <div className="max-w-7xl mx-auto px-5 sm:px-8">
      <p className="overline text-primary mb-4">{overline}</p>
      <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tighter max-w-3xl">{title}</h1>
      {sub && <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">{sub}</p>}
    </div>
  </section>
);

export default function About() {
  return (
    <div data-testid="about-page">
      <PageHeader
        overline="About Us"
        title="Stress-free property ownership, reimagined."
        sub="Property Being is a modern property management company based in Indore, Madhya Pradesh. We offer stress-free property ownership through smart and reliable services."
      />

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 grid lg:grid-cols-2 gap-14 items-center">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <p className="overline text-primary mb-3">Who We Are</p>
          <h2 className="font-display text-3xl font-semibold tracking-tight mb-6">Local roots, global reach.</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Whether you're an NRI, a local investor, or a homeowner living outside Indore, we manage everything for you —
            from finding the right tenants to handling rent, repairs, and legal formalities.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            Tech-enabled, transparent and personal — we treat every property as if it were our own.
          </p>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="rounded-3xl overflow-hidden">
          <img src="https://images.unsplash.com/photo-1754245646808-326b66f9fcef?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200" alt="Indore architecture" className="w-full h-[420px] object-cover" />
        </motion.div>
      </section>

      <section className="border-y border-white/10 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 grid md:grid-cols-2 gap-6">
          {[
            { icon: Target, title: "Our Mission", text: "To simplify property ownership by providing professional, tech-enabled, and transparent property management services." },
            { icon: Eye, title: "Our Vision", text: "To become Madhya Pradesh's most trusted property management brand by 2030." },
          ].map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              data-testid={`about-card-${i}`}
              className="rounded-2xl border border-white/10 bg-card p-9"
            >
              <span className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-primary/15 text-primary mb-5">
                <c.icon className="w-6 h-6" />
              </span>
              <h3 className="font-display text-2xl font-medium tracking-tight mb-3">{c.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{c.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <p className="overline text-primary mb-3">The Property Being Promise</p>
        <h2 className="font-display text-3xl font-semibold tracking-tight mb-10">Why owners trust us</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {WHY_CHOOSE.map((w, i) => (
            <div key={w} data-testid={`about-why-${i}`} className="rounded-2xl border border-white/10 bg-card p-6">
              <span className="font-display text-2xl text-primary/50">0{i + 1}</span>
              <p className="mt-2 font-medium">{w}</p>
            </div>
          ))}
        </div>
        <Link to="/contact" data-testid="about-contact-cta" className="mt-12 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/85 transition-colors">
          Talk to our team <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
