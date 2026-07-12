import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Briefcase, HandCoins, Laptop, MapPin, Navigation, Wrench } from "lucide-react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getSession, updateSession, type Role, type WorkType } from "@/lib/session";
import { ensureSellerProfile } from "@/lib/gigs-data";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [{ title: "Get set up — GiggsDone" }, { name: "robots", content: "noindex" }],
  }),
  component: Onboarding,
});

const cities = [
  "Bengaluru",
  "Mumbai",
  "Delhi",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Kolkata",
  "Ahmedabad",
  "Jaipur",
  "Kochi",
  "Chandigarh",
  "Lucknow",
];

function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [role, setRole] = useState<Role>("hirer");
  const [workType, setWorkType] = useState<WorkType>("physical");
  const [city, setCity] = useState("Bengaluru");

  useEffect(() => {
    if (typeof window === "undefined") return;
    getSession().then((s) => {
      if (!s) navigate({ to: "/auth" });
    });
  }, [navigate]);

  const finish = async () => {
    await updateSession({ role, workType, city });
    if (role === "seller") await ensureSellerProfile();
    navigate({ to: role === "seller" ? "/dashboard" : "/sellers" });
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setCity("Bengaluru");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => setCity("Bengaluru (auto-detected)"),
      () => setCity("Bengaluru"),
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mb-6">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`h-1.5 w-10 rounded-full ${n <= step ? "bg-primary" : "bg-border"}`}
            />
          ))}
        </div>

        {step === 1 && (
          <section className="rounded-3xl border border-border bg-card p-8">
            <h1 className="font-display text-2xl font-extrabold">How will you use GiggsDone?</h1>
            <p className="text-sm text-muted-foreground mt-1">
              You can switch or add the other role later.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => setRole("hirer")}
                className={`text-left rounded-2xl border p-5 transition ${role === "hirer" ? "border-primary bg-primary/5 shadow-warm" : "border-border hover:border-primary/40"}`}
              >
                <HandCoins className="h-6 w-6 text-primary" />
                <div className="font-display font-bold mt-3">I want to hire</div>
                <div className="text-sm text-muted-foreground">
                  Find someone to get things done for me.
                </div>
              </button>
              <button
                onClick={() => setRole("seller")}
                className={`text-left rounded-2xl border p-5 transition ${role === "seller" ? "border-primary bg-primary/5 shadow-warm" : "border-border hover:border-primary/40"}`}
              >
                <Briefcase className="h-6 w-6 text-primary" />
                <div className="font-display font-bold mt-3">I want to work</div>
                <div className="text-sm text-muted-foreground">Offer my skills and get hired.</div>
              </button>
            </div>
            <div className="mt-8 flex justify-end">
              <button
                onClick={() => setStep(2)}
                className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-warm"
              >
                Continue
              </button>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="rounded-3xl border border-border bg-card p-8">
            <h1 className="font-display text-2xl font-extrabold">
              {role === "hirer" ? "What kind of work do you need?" : "What kind of work do you do?"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">You can change this per gig later.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => setWorkType("physical")}
                className={`text-left rounded-2xl border p-5 transition ${workType === "physical" ? "border-primary bg-primary/5 shadow-warm" : "border-border hover:border-primary/40"}`}
              >
                <Wrench className="h-6 w-6 text-primary" />
                <div className="font-display font-bold mt-3">Physical / in-person</div>
                <div className="text-sm text-muted-foreground">
                  Matched by location, distance shown.
                </div>
              </button>
              <button
                onClick={() => setWorkType("digital")}
                className={`text-left rounded-2xl border p-5 transition ${workType === "digital" ? "border-primary bg-primary/5 shadow-warm" : "border-border hover:border-primary/40"}`}
              >
                <Laptop className="h-6 w-6 text-primary" />
                <div className="font-display font-bold mt-3">Digital / remote</div>
                <div className="text-sm text-muted-foreground">
                  Matched India-wide, tagged Remote.
                </div>
              </button>
            </div>
            <div className="mt-8 flex justify-between">
              <button
                onClick={() => setStep(1)}
                className="rounded-full border border-border px-6 py-2.5 text-sm font-semibold"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-warm"
              >
                Continue
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="rounded-3xl border border-border bg-card p-8">
            <h1 className="font-display text-2xl font-extrabold">Where are you based?</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {workType === "digital"
                ? "For remote work we still show your city for context."
                : "We'll show you people nearby first."}
            </p>
            <button
              onClick={detectLocation}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm hover:border-primary/50"
            >
              <Navigation className="h-4 w-4" /> Use my current location
            </button>
            <div className="mt-4 relative">
              <MapPin className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <select
                value={city.replace(" (auto-detected)", "")}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-input bg-background pl-9 pr-4 py-3 text-sm outline-none focus:border-primary"
              >
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="mt-8 flex justify-between">
              <button
                onClick={() => setStep(2)}
                className="rounded-full border border-border px-6 py-2.5 text-sm font-semibold"
              >
                Back
              </button>
              <button
                onClick={finish}
                className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-warm"
              >
                Finish setup
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
