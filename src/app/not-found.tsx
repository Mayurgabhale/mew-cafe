import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container flex min-h-[80svh] flex-col items-start justify-center pt-24">
      <p className="eyebrow">404</p>
      <h1 className="mt-6 text-display-lg text-espresso">This cup is empty.</h1>
      <p className="mt-6 max-w-md text-charcoal-soft">The page you were looking for has wandered off — like a cat in search of sunlight.</p>
      <Link href="/" className="link-underline mt-10 text-sm uppercase tracking-[0.16em] text-espresso">Back home</Link>
    </section>
  );
}
