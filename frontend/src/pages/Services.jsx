import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowRight } from "lucide-react";
import { SERVICES, AREAS } from "@/lib/content";

export default function Services() {
  return (
    <div data-testid="services-page">
      <section className="relative pt-36 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="overline text-primary mb-4">Our Services</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tighter max-w-3xl">
            Total care for your property — hands-free, worry-free.
          </h1>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => {
            const Icon = Icons[s.icon] || Icons.Home;
            return (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                data-testid={`service-card-${i}`}
                className="group rounded-2xl border border-white/10 bg-card p-7 transition-transform hover:-translate-y-1 hover:border-primary/40"
              >
                <span className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-primary/15 text-primary mb-5">
                  <Icon className="w-6 h-6" />
                </span>
                <h3 className="font-display text-xl font-medium tracking-tight mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-white/10 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
          <p className="overline text-primary mb-3">Coverage</p>
          <h2 className="font-display text-3xl font-semibold tracking-tight mb-8">Areas we serve</h2>
          <div className="flex flex-wrap gap-3">
            {AREAS.map((a) => (
              <span key={a} className="rounded-full border border-white/10 bg-card px-5 py-2.5 text-sm text-foreground/85">{a}</span>
            ))}
            <span className="rounded-full border border-primary/40 bg-primary/10 px-5 py-2.5 text-sm text-primary">& More</span>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 text-center">
        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight max-w-2xl mx-auto">
          Not sure which service you need?
        </h2>
        <p className="mt-4 text-muted-foreground">Book a free consultation and we'll tailor a plan for your property.</p>
        <Link to="/contact" data-testid="services-cta" className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/85 transition-colors">
          Book a Free Consultation <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
