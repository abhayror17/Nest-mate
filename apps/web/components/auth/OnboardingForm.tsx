"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { majorCities } from "@/lib/mockData";
import { ArrowRight, Sparkles } from "lucide-react";

const ONBOARDED_KEY = "nestmate_onboarded";

export function completeOnboarding(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ONBOARDED_KEY, "true");
  } catch {
    // localStorage unavailable (private browsing, etc.)
  }
}

export function isOnboardingDone(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(ONBOARDED_KEY) === "true";
  } catch {
    return false;
  }
}

type OnboardingData = {
  occupation: "student" | "working_professional" | "";
  collegeOrCompany: string;
  gender: "male" | "female" | "other" | "";
  preferredCity: string;
};

export function OnboardingForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    occupation: "",
    collegeOrCompany: "",
    gender: "",
    preferredCity: "",
  });
  const [saving, setSaving] = useState(false);

  const steps = [
    {
      title: "What brings you here?",
      description: "Tell us a bit about yourself so we can tailor your experience.",
      content: (
        <div className="flex flex-col gap-3">
          {[
            { value: "student", label: "I'm a student" },
            { value: "working_professional", label: "I'm a working professional" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setData({ ...data, occupation: opt.value as "student" | "working_professional" })}
              className={`rounded-2xl border px-5 py-4 text-left font-bold transition ${
                data.occupation === opt.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-line bg-surface text-secondary hover:border-primary/30"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "Where are you based?",
      description: "Select your preferred city to discover listings nearby.",
      content: (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {majorCities.map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => setData({ ...data, preferredCity: city.name })}
              className={`rounded-2xl border px-4 py-3 text-center text-sm font-bold transition ${
                data.preferredCity === city.name
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-line bg-surface text-secondary hover:border-primary/30"
              }`}
            >
              {city.name}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "Almost done!",
      description: "A few more details to complete your profile.",
      content: (
        <div className="space-y-4">
          <div>
            <label htmlFor="onboard-college" className="text-sm font-bold text-secondary">
              College / Company
            </label>
            <input
              id="onboard-college"
              type="text"
              value={data.collegeOrCompany}
              onChange={(e) => setData({ ...data, collegeOrCompany: e.target.value })}
              placeholder="e.g. Christ University, Infosys"
              className="mt-1.5 block w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-secondary outline-none transition focus:border-primary/50"
              maxLength={100}
            />
          </div>
          <fieldset>
            <legend className="text-sm font-bold text-secondary">Gender</legend>
            <div className="mt-2 flex gap-3">
              {(["male", "female", "other"] as const).map((g) => (
                <label
                  key={g}
                  className={`flex flex-1 cursor-pointer items-center justify-center rounded-2xl border px-4 py-3 text-sm font-bold transition ${
                    data.gender === g
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-line bg-surface text-secondary/60 hover:border-primary/30"
                  }`}
                >
                  <input
                    type="radio"
                    name="gender"
                    value={g}
                    checked={data.gender === g}
                    onChange={() => setData({ ...data, gender: g })}
                    className="sr-only"
                  />
                  {g.charAt(0).toUpperCase() + g.slice(1)}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      ),
    },
  ];

  async function handleFinish() {
    setSaving(true);
    localStorage.setItem("nestmate_onboarding", JSON.stringify(data));
    completeOnboarding();
    router.push("/");
  }

  const current = steps[step]!;
  const canProceed =
    (step === 0 && data.occupation) ||
    (step === 1 && data.preferredCity) ||
    (step === 2 && data.gender);

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[20px] border border-line bg-white p-8 shadow-soft">
        {/* Step indicator */}
        <div className="flex items-center gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-full transition ${
                i <= step ? "bg-primary" : "bg-surface"
              }`}
            />
          ))}
        </div>

        <div className="mt-6 flex items-start gap-3">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h1 className="font-display text-2xl font-bold text-secondary">{current.title}</h1>
            <p className="mt-1 text-secondary/65">{current.description}</p>
          </div>
        </div>

        <div className="mt-8">{current.content}</div>

        <div className="mt-8 flex justify-between">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="rounded-2xl border border-line px-6 py-3 text-sm font-bold text-secondary transition hover:bg-surface"
            >
              Back
            </button>
          ) : (
            <div />
          )}
          {step < steps.length - 1 ? (
            <button
              type="button"
              disabled={!canProceed}
              onClick={() => setStep(step + 1)}
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3 font-bold text-white transition hover:bg-[#e85f2d] disabled:opacity-60"
            >
              Continue
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!canProceed || saving}
              onClick={handleFinish}
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3 font-bold text-white transition hover:bg-[#e85f2d] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Get started"}
              {!saving && <ArrowRight className="h-5 w-5" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
