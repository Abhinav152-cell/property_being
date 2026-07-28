import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { BedDouble, Bath, Maximize, MapPin, ArrowRight, Loader2 } from "lucide-react";
import api from "@/lib/api";

const FILTERS = [
  { label: "All", value: "" },
  { label: "For Rent", value: "Rent" },
  { label: "For Sale", value: "Sale" },
];

export default function Properties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .get("/properties", { params: filter ? { purpose: filter } : {} })
      .then((res) => setProperties(res.data))
      .catch(() => setProperties([]))
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div data-testid="properties-page">
      <section className="relative pt-36 pb-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="overline text-primary mb-4">Property Listings</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tighter max-w-3xl">
            Homes & spaces we manage.
          </h1>
          <p className="mt-6 text-muted-foreground max-w-2xl">
            A curated selection of managed rental and resale properties across Indore.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="flex flex-wrap gap-3 mb-10">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              data-testid={`property-filter-${f.value || "all"}`}
              className={`rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${
                filter === f.value
                  ? "bg-primary text-primary-foreground"
                  : "border border-white/10 bg-card text-foreground/80 hover:border-primary/40"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-24" data-testid="properties-loading">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : properties.length === 0 ? (
          <p className="text-muted-foreground py-24 text-center" data-testid="properties-empty">No properties found.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((p, i) => (
              <motion.article
                key={p.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                data-testid={`property-card-${i}`}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-card transition-transform hover:-translate-y-1 hover:border-primary/40"
              >
                <div className="relative h-56 overflow-hidden">
                  <img src={p.image} alt={p.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute top-4 left-4 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                    For {p.purpose}
                  </span>
                  <span className="absolute top-4 right-4 rounded-full bg-background/70 backdrop-blur px-3 py-1 text-xs font-medium text-foreground">
                    {p.type}
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
                    <MapPin className="w-3.5 h-3.5 text-primary" /> {p.location}
                  </div>
                  <h3 className="font-display text-xl font-medium tracking-tight mb-3">{p.title}</h3>
                  <p className="text-primary font-semibold mb-4">{p.price}</p>
                  <div className="flex items-center gap-5 text-sm text-muted-foreground border-t border-white/10 pt-4">
                    {p.bedrooms > 0 && (
                      <span className="flex items-center gap-1.5"><BedDouble className="w-4 h-4" /> {p.bedrooms}</span>
                    )}
                    <span className="flex items-center gap-1.5"><Bath className="w-4 h-4" /> {p.bathrooms}</span>
                    <span className="flex items-center gap-1.5"><Maximize className="w-4 h-4" /> {p.area}</span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-24">
        <div className="rounded-3xl border border-primary/25 bg-card p-10 sm:p-14 text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight">Have a property to rent or sell?</h2>
          <p className="mt-4 text-muted-foreground">List it with us and reach the right tenants and buyers faster.</p>
          <Link to="/list-property" data-testid="properties-cta" className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/85 transition-colors">
            List Your Property <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
