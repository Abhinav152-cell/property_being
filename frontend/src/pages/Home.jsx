import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { ArrowRight, Check, Star, Quote } from "lucide-react";
import { SITE, SERVICES, WHY_CHOOSE, AREAS } from "@/lib/content";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] } }),
};

const HERO_IMG =
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?crop=entropy&cs=srgb&fm=jpg&q=85&w=2000";

export default function Home() {
  return (
    <div data-testid="home-page">
      {/* HERO */}
      <section className="relative min-h-[92vh] flex items-end overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO_IMG} alt="Luxury home in Indore" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pb-20 pt-32 w-full">
          <motion.p initial="hidden" animate="show" variants={fadeUp} className="overline text-primary mb-5">
            Indore · Madhya Pradesh
          </motion.p>
          <motion.h1
            initial="hidden"
            animate="show"
            custom={1}
            variants={fadeUp}
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tighter leading-[1.05] max-w-3xl"
          >
            Managing Homes,<br />
            <span className="text-primary">Elevating Indore.</span>
          </motion.h1>
          <motion.p
            initial="hidden"
            animate="show"
            custom={2}
            variants={fadeUp}
            className="mt-6 text-base md:text-lg text-foreground/80 max-w-xl leading-relaxed"
          >
            Expert property management for NRIs, landlords & busy professionals across Madhya Pradesh.
          </motion.p>
          <motion.div initial="hidden" animate="show" custom={3} variants={fadeUp} className="mt-9 flex flex-col sm:flex-row gap-4">
            <Link
              to="/list-property"
              data-testid="hero-list-property-btn"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
            >
              List Your Property Now
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/contact"
              data-testid="hero-consultation-btn"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-semibold text-foreground backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              Book a Free Consultation
            </Link>
          </motion.div>
        </div>
      </section>

      {/* FEATURED SERVICES BENTO */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-24">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
          <div>
            <p className="overline text-primary mb-3">What We Do</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight max-w-lg">
              Featured property services
            </h2>
          </div>
          <Link to="/services" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:gap-3 transition-all" data-testid="home-all-services-link">
            View all services <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.slice(0, 6).map((s, i) => {
            const Icon = Icons[s.icon] || Icons.Home;
            return (
              <motion.div
                key={s.title}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-60px" }}
                custom={i}
                variants={fadeUp}
                data-testid={`home-service-card-${i}`}
                className={`group rounded-2xl border border-white/10 bg-card p-7 transition-transform hover:-translate-y-1 hover:border-primary/40 ${
                  i === 0 ? "lg:row-span-2 lg:flex lg:flex-col lg:justify-between" : ""
                }`}
              >
                <div>
                  <span className="inline-flex w-12 h-12 items-center justify-center rounded-xl bg-primary/15 text-primary mb-5">
                    <Icon className="w-6 h-6" />
                  </span>
                  <h3 className="font-display text-xl font-medium tracking-tight mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
                {i === 0 && (
                  <img
                    src="https://images.unsplash.com/photo-1724582586458-a51791349977?crop=entropy&cs=srgb&fm=jpg&q=85&w=800"
                    alt="Managed interior"
                    className="mt-6 rounded-xl h-40 w-full object-cover hidden lg:block"
                  />
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* WHY CHOOSE */}
      <section className="border-y border-white/10 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-24 grid lg:grid-cols-2 gap-14 items-center">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
            <div className="relative rounded-3xl overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1706808849780-7a04fbac83ef?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200"
                alt="Modern home exterior"
                className="w-full h-[440px] object-cover"
              />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-3xl" />
            </div>
          </motion.div>
          <div>
            <p className="overline text-primary mb-3">Why Property Being</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight mb-8">
              Stress-free ownership, handled locally.
            </h2>
            <ul className="space-y-4">
              {WHY_CHOOSE.map((w, i) => (
                <motion.li
                  key={w}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  custom={i}
                  variants={fadeUp}
                  className="flex items-center gap-4"
                  data-testid={`why-choose-${i}`}
                >
                  <span className="inline-flex w-8 h-8 items-center justify-center rounded-full bg-primary/15 text-primary shrink-0">
                    <Check className="w-4 h-4" />
                  </span>
                  <span className="text-foreground/90">{w}</span>
                </motion.li>
              ))}
            </ul>
            <Link
              to="/about"
              data-testid="home-about-link"
              className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold hover:bg-white/5 transition-colors"
            >
              Learn more about us <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* AREAS */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-24">
        <p className="overline text-primary mb-3">Coverage</p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight mb-10">Areas we serve</h2>
        <div className="flex flex-wrap gap-3">
          {AREAS.map((a, i) => (
            <motion.span
              key={a}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              custom={i}
              variants={fadeUp}
              data-testid={`home-area-${i}`}
              className="rounded-full border border-white/10 bg-card px-5 py-2.5 text-sm text-foreground/85 hover:border-primary/40 hover:text-primary transition-colors"
            >
              {a}
            </motion.span>
          ))}
          <span className="rounded-full border border-primary/40 bg-primary/10 px-5 py-2.5 text-sm text-primary">& More</span>
        </div>
      </section>

      {/* TESTIMONIAL */}
      <section className="border-y border-white/10 bg-secondary/30">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-24 text-center">
          <Quote className="w-10 h-10 text-primary mx-auto mb-8" />
          <p className="font-display text-2xl sm:text-3xl font-medium tracking-tight leading-snug" data-testid="testimonial-quote">
            "Property Being took care of everything — from tenant selection to maintenance. Truly professional and reliable!"
          </p>
          <div className="mt-8 flex items-center justify-center gap-1 text-primary">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-primary" />
            ))}
          </div>
          <p className="mt-5 text-sm text-muted-foreground">— Ramesh Patel, NRI Property Owner</p>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-24">
        <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-card p-10 sm:p-16">
          <div className="relative z-10 max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
              Ready to hand over your property to trusted hands?
            </h2>
            <p className="mt-4 text-muted-foreground">
              Fill out a quick form and our team will get in touch within 24 hours.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link to="/list-property" data-testid="cta-list-btn" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/85 transition-colors">
                List Your Property <ArrowRight className="w-4 h-4" />
              </Link>
              <a href={`tel:+91${SITE.phone}`} data-testid="cta-call-btn" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-3.5 text-sm font-semibold hover:bg-white/5 transition-colors">
                Call {SITE.phoneDisplay}
              </a>
            </div>
          </div>
          <Icons.Building2 className="absolute -right-6 -bottom-6 w-64 h-64 text-primary/5" />
        </div>
      </section>
    </div>
  );
}
