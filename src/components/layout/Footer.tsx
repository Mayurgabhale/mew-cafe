import Link from "next/link";
import { navLinks, site } from "@/config/site";
import { directionsLink, formattedAddress, whatsappLink } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { NeonSign } from "@/components/decor/Decor";

export function Footer() {
  const address = formattedAddress();
  const wa = whatsappLink();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-charcoal text-ivory">
      <div className="container pb-10 pt-24 md:pt-32">
        <div className="grid gap-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo tone="light" />
            <p className="mt-8 max-w-sm font-serif text-3xl font-light leading-tight text-ivory/90">
              {site.tagline}
            </p>
            <p lang="ko" className="mt-3 font-serif text-lg text-ivory/40">잠시 쉬어 가세요</p>
          </div>

          <div className="grid grid-cols-2 gap-10 md:col-span-7 md:grid-cols-3">
            <div>
              <h2 className="font-sans text-eyebrow font-semibold uppercase text-ivory/50">Explore</h2>
              <ul className="mt-6 space-y-3 text-sm">
                {navLinks.map((l) => (
                  <li key={l.href}><Link href={l.href} className="link-underline text-ivory/85 hover:text-ivory">{l.label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-sans text-eyebrow font-semibold uppercase text-ivory/50">Contact</h2>
              <ul className="mt-6 space-y-3 text-sm text-ivory/85">
                <li>{site.phone ? <a className="link-underline" href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a> : <FooterPh>Phone</FooterPh>}</li>
                <li>{site.email ? <a className="link-underline" href={`mailto:${site.email}`}>{site.email}</a> : <FooterPh>Email</FooterPh>}</li>
                <li>{wa ? <a className="link-underline" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a> : <FooterPh>WhatsApp</FooterPh>}</li>
              </ul>
            </div>
            <div className="col-span-2 md:col-span-1">
              <h2 className="font-sans text-eyebrow font-semibold uppercase text-ivory/50">Find us</h2>
              <address className="mt-6 text-sm not-italic leading-relaxed text-ivory/85">
                {address ?? <FooterPh>Address · {site.address.city}</FooterPh>}
              </address>
              <a href={directionsLink()} target="_blank" rel="noopener noreferrer" className="link-underline mt-4 inline-block text-sm text-ivory">
                Get directions ↗
              </a>
              <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {site.socials.map((s) =>
                  s.url ? (
                    <li key={s.label}><a href={s.url} target="_blank" rel="noopener noreferrer" className="link-underline text-ivory/85">{s.label}</a></li>
                  ) : (
                    <li key={s.label}><FooterPh>{s.label}</FooterPh></li>
                  ),
                )}
              </ul>
            </div>
          </div>
        </div>

        <div aria-hidden className="mt-24 flex justify-center">
          <NeonSign className="scale-125 md:scale-150" sub={<span lang="ko">또 만나요</span>}>see you soon</NeonSign>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-ivory/10 pt-6 text-xs text-ivory/45 md:flex-row md:items-center">
          <p>© {year} {site.name}. All rights reserved.</p>
          <p>Korean-inspired café · {site.address.city}, India</p>
        </div>
      </div>
    </footer>
  );
}

function FooterPh({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-ivory/25 px-2.5 py-0.5 text-[0.68rem] uppercase tracking-[0.14em] text-ivory/50" title="Editable placeholder — update in src/config/site.ts">
      {children} · TBC
    </span>
  );
}
