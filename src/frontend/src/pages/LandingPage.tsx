import { Button } from "@/components/ui/button";
import { Clock, Droplets, ShieldCheck, Star } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Hero */}
      <section className="relative min-h-screen flex flex-col">
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/generated/carwash-hero.dim_1200x600.jpg"
            alt="Morning car wash service"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-primary/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        {/* Nav */}
        <header className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6">
          <div className="flex items-center gap-2">
            <Droplets className="w-7 h-7 text-white" />
            <span className="font-display font-bold text-xl text-white tracking-tight">
              MorningWash
            </span>
          </div>
          <Button
            data-ocid="auth.login_button"
            onClick={login}
            disabled={isLoggingIn}
            className="bg-white text-primary hover:bg-white/90 font-semibold shadow-lg"
          >
            {isLoggingIn ? "Connecting…" : "Sign In"}
          </Button>
        </header>

        {/* Hero content */}
        <div className="relative z-10 flex-1 flex items-center">
          <div className="px-6 md:px-12 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-white/30">
                <Clock className="w-3.5 h-3.5" />
                Every morning, spotlessly clean
              </div>
              <h1 className="font-display text-5xl md:text-7xl font-bold text-white leading-tight mb-6">
                Your car, <br />
                <em className="not-italic text-accent">gleaming</em> by dawn.
              </h1>
              <p className="text-white/80 text-lg md:text-xl mb-8 leading-relaxed">
                Subscribe to daily morning car wash service. Professionals clean
                your car while you sleep — find it sparkling every day.
              </p>
              <Button
                data-ocid="auth.login_button"
                onClick={login}
                disabled={isLoggingIn}
                size="lg"
                className="bg-accent text-accent-foreground hover:bg-accent/90 font-bold text-base shadow-xl px-8 py-6 h-auto"
              >
                {isLoggingIn ? "Connecting…" : "Get Started Free"}
              </Button>
            </motion.div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="relative z-10" aria-hidden="true">
          <svg
            viewBox="0 0 1440 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full"
            role="presentation"
          >
            <title>Decorative wave</title>
            <path
              d="M0 80L1440 80L1440 20C1200 70 960 0 720 30C480 60 240 10 0 40L0 80Z"
              fill="oklch(0.98 0.004 220)"
            />
          </svg>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 md:px-12 py-16 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-4xl font-bold text-foreground mb-4">
            How it works
          </h2>
          <p className="text-muted-foreground text-lg">
            Simple, reliable, and always on time.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: <ShieldCheck className="w-6 h-6" />,
              title: "Register & Subscribe",
              desc: "Add your car details and pick a monthly plan that fits your needs. Basic, Standard, or Premium.",
              color: "bg-primary/10 text-primary",
            },
            {
              icon: <Clock className="w-6 h-6" />,
              title: "Daily Morning Service",
              desc: "Trained workers are assigned each morning and arrive at your parking spot before 8 AM.",
              color: "bg-accent/20 text-accent-foreground",
            },
            {
              icon: <Star className="w-6 h-6" />,
              title: "Track & Pay",
              desc: "Real-time cleaning status, transparent payment history, and easy monthly billing.",
              color: "bg-secondary text-secondary-foreground",
            },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-card rounded-2xl p-8 shadow-card border border-border"
            >
              <div className={`inline-flex p-3 rounded-xl mb-5 ${f.color}`}>
                {f.icon}
              </div>
              <h3 className="font-display text-xl font-bold text-foreground mb-3">
                {f.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Plans */}
      <section className="px-6 md:px-12 py-16 bg-secondary/30">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-display text-4xl font-bold mb-4">
            Transparent Pricing
          </h2>
          <p className="text-muted-foreground text-lg mb-12">
            No hidden fees. Cancel anytime.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                plan: "Basic",
                price: "$15",
                desc: "Exterior rinse & dry",
                color: "border-border",
              },
              {
                plan: "Standard",
                price: "$25",
                desc: "Exterior wash + interior wipe",
                color: "border-primary",
                highlight: true,
              },
              {
                plan: "Premium",
                price: "$40",
                desc: "Full detail + tire shine",
                color: "border-accent",
              },
            ].map((p) => (
              <div
                key={p.plan}
                className={`bg-card rounded-2xl p-8 border-2 ${p.color} ${
                  p.highlight ? "shadow-glow scale-105" : "shadow-card"
                } transition-all`}
              >
                {p.highlight && (
                  <span className="inline-block bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full mb-4">
                    Most Popular
                  </span>
                )}
                <div className="font-display text-3xl font-bold text-foreground">
                  {p.price}
                  <span className="text-muted-foreground text-base font-normal">
                    /mo
                  </span>
                </div>
                <div className="font-display text-xl font-semibold mt-2 mb-3">
                  {p.plan}
                </div>
                <p className="text-muted-foreground text-sm">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="px-6 md:px-12 py-8 border-t border-border text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
