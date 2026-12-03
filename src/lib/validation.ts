/** Shared client + server validation for the contact form. */

export interface ContactInput {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  /** Honeypot — must stay empty. */
  company: string;
}

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+]?[\d\s()-]{7,18}$/;

export function validateContact(v: Partial<ContactInput>): ContactErrors {
  const e: ContactErrors = {};
  const name = (v.name ?? "").trim();
  const email = (v.email ?? "").trim();
  const phone = (v.phone ?? "").trim();
  const message = (v.message ?? "").trim();

  if (name.length < 2) e.name = "Please tell us your name.";
  else if (name.length > 80) e.name = "That name is a little long.";

  if (!email) e.email = "We'll need an email to reply.";
  else if (!EMAIL.test(email) || email.length > 120) e.email = "That email doesn't look quite right.";

  if (phone && !PHONE.test(phone)) e.phone = "Please check the phone number.";

  if (message.length < 10) e.message = "A few more words, please (10+ characters).";
  else if (message.length > 2000) e.message = "Please keep it under 2,000 characters.";

  return e;
}
