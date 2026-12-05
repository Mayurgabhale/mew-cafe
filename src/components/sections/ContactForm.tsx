"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { cn, whatsappLink } from "@/lib/utils";
import { site } from "@/config/site";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import { validateContact, type ContactErrors, type ContactInput } from "@/lib/validation";

// Static hosting (e.g. GoDaddy shared hosting) has no server, so the form hands the
// message to WhatsApp or email instead of posting to /api/contact.
const STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

const empty: ContactInput = { name: "", email: "", phone: "", topic: "General", message: "", company: "" };

export function ContactForm() {
  const [values, setValues] = useState<ContactInput>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactInput, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const set = (k: keyof ContactInput, v: string) => {
    const next = { ...values, [k]: v };
    setValues(next);
    if (touched[k]) setErrors(validateContact(next));
  };
  const blur = (k: keyof ContactInput) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validateContact(values));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateContact(values);
    setErrors(errs);
    setTouched({ name: true, email: true, phone: true, message: true });
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      document.getElementById(`cf-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    const done = () => {
      setStatus("sent");
      setValues(empty);
      setTouched({});
    };
    // Opens WhatsApp (or the visitor's email app) with the message filled in.
    const handOff = () => {
      const text = `Hi ${site.name}! I'm ${values.name.trim()}${values.phone?.trim() ? ` (${values.phone.trim()})` : ""}.\n${values.message.trim()}`;
      const wa = whatsappLink(text);
      if (wa) {
        window.open(wa, "_blank", "noopener");
        return true;
      }
      if (site.email) {
        const subject = `${values.topic || "Hello"} from the ${site.name} website`;
        window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${text}\n\nReply to: ${values.email.trim()}`)}`;
        return true;
      }
      return false;
    };
    if (STATIC) {
      if (handOff()) done();
      else setStatus("error");
      return;
    }
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error(String(res.status));
      done();
    } catch {
      if (handOff()) done();
      else setStatus("error");
    }
  };

  const field = "peer w-full border-0 border-b bg-transparent px-0 pb-3 pt-6 text-[1rem] text-charcoal outline-none transition-colors duration-500 placeholder:text-transparent focus:border-espresso focus:ring-0";
  const label = "pointer-events-none absolute left-0 top-6 origin-left text-sm text-espresso/60 transition-all duration-500 ease-silk peer-focus:-translate-y-5 peer-focus:scale-[0.82] peer-[:not(:placeholder-shown)]:-translate-y-5 peer-[:not(:placeholder-shown)]:scale-[0.82]";

  const err = (k: keyof ContactInput) => (
    <AnimatePresence>
      {touched[k] && errors[k] && (
        <motion.p
          id={`cf-${k}-err`}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-2 text-xs text-[#9A3B2E]"
          role="alert"
        >
          {errors[k]}
        </motion.p>
      )}
    </AnimatePresence>
  );

  const border = (k: keyof ContactInput) => (touched[k] && errors[k] ? "border-[#9A3B2E]/70" : "border-espresso/25");
  const aria = (k: keyof ContactInput) => ({
    "aria-invalid": !!(touched[k] && errors[k]),
    "aria-describedby": touched[k] && errors[k] ? `cf-${k}-err` : undefined,
  });

  if (status === "sent") {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="py-10" role="status">
        <p className="font-serif text-3xl text-espresso">Thank you — message received.</p>
        <p className="mt-3 text-charcoal-soft">We&apos;ll get back to you soon. 고마워요.</p>
        <button onClick={() => setStatus("idle")} className="link-underline mt-8 text-sm text-espresso">
          Send another
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4" aria-label="Contact MEW CAFÉ">
      {/* honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Company<input tabIndex={-1} autoComplete="off" value={values.company} onChange={(e) => set("company", e.target.value)} /></label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-8">
        <div className="relative">
          <input id="cf-name" name="name" autoComplete="name" placeholder="Name" value={values.name}
            onChange={(e) => set("name", e.target.value)} onBlur={() => blur("name")} className={cn(field, border("name"))} {...aria("name")} />
          <label htmlFor="cf-name" className={label}>Your name *</label>
          {err("name")}
        </div>
        <div className="relative">
          <input id="cf-email" name="email" type="email" autoComplete="email" placeholder="Email" value={values.email}
            onChange={(e) => set("email", e.target.value)} onBlur={() => blur("email")} className={cn(field, border("email"))} {...aria("email")} />
          <label htmlFor="cf-email" className={label}>Email *</label>
          {err("email")}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-8">
        <div className="relative">
          <input id="cf-phone" name="phone" type="tel" autoComplete="tel" placeholder="Phone" value={values.phone}
            onChange={(e) => set("phone", e.target.value)} onBlur={() => blur("phone")} className={cn(field, border("phone"))} {...aria("phone")} />
          <label htmlFor="cf-phone" className={label}>Phone (optional)</label>
          {err("phone")}
        </div>
        <div className="relative">
          <select id="cf-topic" name="topic" value={values.topic} onChange={(e) => set("topic", e.target.value)}
            className={cn(field, "appearance-none border-espresso/25 pt-6")}>
            {["General", "Table reservation", "Events & private hire", "Collaborations", "Careers"].map((t) => <option key={t}>{t}</option>)}
          </select>
          <label htmlFor="cf-topic" className="pointer-events-none absolute left-0 top-1 text-[0.72rem] text-espresso/60">Topic</label>
          <svg className="pointer-events-none absolute right-0 top-8 h-3 w-3 text-espresso/60" viewBox="0 0 12 12" aria-hidden><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
        </div>
      </div>

      <div className="relative">
        <textarea id="cf-message" name="message" rows={4} placeholder="Message" value={values.message}
          onChange={(e) => set("message", e.target.value)} onBlur={() => blur("message")} className={cn(field, "resize-none", border("message"))} {...aria("message")} />
        <label htmlFor="cf-message" className={label}>Message *</label>
        {err("message")}
      </div>

      <div className="flex flex-wrap items-center gap-6 pt-6">
        <MagneticButton type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : <>Send message <Arrow /></>}
        </MagneticButton>
        {status === "error" && (
          <p className="text-sm text-[#9A3B2E]" role="alert">Something went wrong. Please try again, or reach us on WhatsApp.</p>
        )}
      </div>
    </form>
  );
}
