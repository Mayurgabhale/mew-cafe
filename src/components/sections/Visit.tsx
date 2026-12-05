import { site } from "@/config/site";
import { directionsLink, formattedAddress, whatsappLink } from "@/lib/utils";
import { Placeholder } from "@/components/ui/Logo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import { ContactForm } from "./ContactForm";
import { OpenSign } from "@/components/decor/Decor";

/** 08 — Visit us: address, map, hours, contact details and a validated form. */
export function Visit({ standalone = false }: { standalone?: boolean }) {
  const address = formattedAddress();
  const wa = whatsappLink();

  return (
    <section id="visit" className={standalone ? "pb-32 pt-6" : "scroll-mt-20 py-20 sm:py-28 md:py-40"} aria-labelledby="visit-title">
      <div className="container">
        {!standalone && (
          <SectionHeading index="08" eyebrow="Visit Us" title="Come for a cup. Stay for the light." korean="오시는 길" />
        )}
        <h2 id="visit-title" className="sr-only">Visit MEW CAFÉ</h2>

        <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Map */}
          <Reveal className="lg:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2px] bg-oat lg:aspect-auto lg:h-full lg:min-h-[520px]">
              {site.mapEmbedUrl ? (
                <iframe
                  src={site.mapEmbedUrl}
                  title={`Map showing ${site.name}`}
                  className="absolute inset-0 h-full w-full grayscale-[35%] sepia-[18%]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              ) : (
                <MapPlaceholder />
              )}
            </div>
          </Reveal>

          {/* Details */}
          <div className="lg:col-span-5">
            <div className="mb-10 flex justify-center lg:justify-start">
              <OpenSign hours={site.hours?.[0]?.time ?? null} />
            </div>
            <Reveal>
              <dl className="divide-y divide-espresso/10 border-y border-espresso/10">
                <Row term="Address">
                  {address ? (
                    <address className="not-italic">{address}</address>
                  ) : (
                    <span className="flex flex-col items-start gap-2">
                      <span>{site.address.city}, {site.address.state}</span>
                      <Placeholder>Street address to be confirmed</Placeholder>
                    </span>
                  )}
                </Row>
                <Row term="Hours">
                  {site.hours ? (
                    <ul className="space-y-1">
                      {site.hours.map((h) => (
                        <li key={h.days} className="flex justify-between gap-6"><span>{h.days}</span><span>{h.time}</span></li>
                      ))}
                    </ul>
                  ) : (
                    <Placeholder>Opening hours to be announced</Placeholder>
                  )}
                </Row>
                <Row term="Phone">
                  {site.phone ? <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hit-area link-underline">{site.phone}</a> : <Placeholder>Phone number</Placeholder>}
                </Row>
                <Row term="Email">
                  {site.email ? <a href={`mailto:${site.email}`} className="hit-area link-underline">{site.email}</a> : <Placeholder>Email address</Placeholder>}
                </Row>
                <Row term="Instagram">
                  {site.instagram.url ? (
                    <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="hit-area link-underline">{site.instagram.handle ?? "Instagram"}</a>
                  ) : (
                    <Placeholder>Instagram handle</Placeholder>
                  )}
                </Row>
              </dl>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-8 flex flex-wrap gap-3">
                <MagneticButton href={directionsLink()} external>Get directions <Arrow /></MagneticButton>
                {wa ? (
                  <MagneticButton href={wa} external variant="outline">WhatsApp us</MagneticButton>
                ) : (
                  <span className="self-center"><Placeholder>WhatsApp number</Placeholder></span>
                )}
              </div>
            </Reveal>
          </div>
        </div>

        {/* Contact form */}
        <div className="mt-28 grid gap-12 border-t border-espresso/10 pt-20 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <h3 className="font-serif text-display-md text-espresso">Say hello</h3>
            <p className="mt-5 max-w-xs text-charcoal-soft">
              Reservations for groups, private events, collaborations — or just a kind word. We read everything.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-4 py-5 text-[0.98rem] text-charcoal">
      <dt className="pt-0.5 text-xs text-espresso/55">{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function MapPlaceholder() {
  return (
    <div className="absolute inset-0" aria-label="Map placeholder — add mapEmbedUrl in src/config/site.ts" role="img">
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <rect width="800" height="600" fill="#E6D9C8" />
        <g stroke="#F5F0E8" strokeLinecap="round" fill="none">
          <path d="M-20 420 C160 380 260 470 420 400 S700 300 840 340" strokeWidth="18" />
          <path d="M120 -20 C160 160 120 300 200 620" strokeWidth="12" />
          <path d="M520 -20 C480 140 560 260 520 620" strokeWidth="10" />
          <path d="M-20 160 C200 200 420 120 840 180" strokeWidth="8" />
          <path d="M300 620 C320 520 380 470 460 430" strokeWidth="6" />
        </g>
        <path d="M600 470 C640 450 700 470 760 440 L820 620 L560 620Z" fill="#A5A58D" opacity="0.35" />
        <path d="M40 40 h120 v80 h-120z M620 60 h110 v70 h-110z" fill="#D6C4AD" opacity="0.6" />
        <g transform="translate(400 300)">
          <circle r="46" fill="#4A332A" opacity="0.08" />
          <circle r="22" fill="#4A332A" opacity="0.14" />
          <path d="M0 6c-10-12-16-20-16-28a16 16 0 0 1 32 0c0 8-6 16-16 28z" fill="#4A332A" transform="translate(0 -14)" />
          <circle cy="-36" r="5" fill="#F5F0E8" />
        </g>
      </svg>
      <span className="absolute bottom-4 left-4 placeholder-chip bg-ivory/80">Map embed — add location</span>
    </div>
  );
}
