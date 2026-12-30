import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Camera, Compass, MapPin, MessageSquare, Search, ShieldCheck, Sparkles, Store } from "lucide-react";

export const metadata: Metadata = {
  title: "List your business free",
  description:
    "List your business on Arizona for free and help customers discover what you offer. Free introductory listing, simple onboarding and a professional business profile.",
  alternates: { canonical: "/business" },
  openGraph: {
    title: "Get Your Business Discovered · Arizona",
    description: "List your business on Arizona for free and help customers discover what you offer.",
    url: "/business",
  },
};

const BENEFITS = [
  {
    icon: Compass,
    title: "Be found when people search",
    body: "Your business appears in Arizona search and city and category discovery, alongside the services customers are already looking for.",
  },
  {
    icon: Store,
    title: "A profile that works like a small website",
    body: "Name, logo, photos, description, hours and location on one shareable page you can send to anyone.",
  },
  {
    icon: MessageSquare,
    title: "Enquiries that reach you",
    body: "Where your listing supports it, customer enquiries and booking requests land in your dashboard instead of a lost DM.",
  },
  {
    icon: ShieldCheck,
    title: "Reviewed, not a free-for-all",
    body: "Every listing is checked by an administrator before it goes live, so customers see real businesses.",
  },
];

const STEPS = [
  { title: "Create your account", body: "An account keeps your listings, enquiries and bookings in one place." },
  { title: "Describe the business", body: "Name, category, what you do, where you are and how customers reach you." },
  { title: "Add your photos", body: "A logo and photographs of the shop, work or team, linked from images you own." },
  { title: "Submit for review", body: "Preview the public profile, confirm authorisation, then send it to our team." },
];

const INCLUDED = [
  "Free introductory listing with no listing fees",
  "Public business profile with logo, photos and description",
  "Category and city discovery placement",
  "Opening hours, address and contact details you choose to publish",
  "Enquiries and booking requests where your category supports them",
  "Owner dashboard for editing your own details",
  "Administrator review before anything is published",
  "Save and share actions for customers on your profile",
];

const CATEGORIES = [
  "Local shops and retail",
  "Restaurants, cafés and bakeries",
  "Salons, spas and grooming",
  "Home services and repairs",
  "Freelancers and independent professionals",
  "Classes, coaching and education",
  "Clinics and professional practices",
  "Events, photography and creative studios",
];

const FAQ = [
  {
    q: "Is it really free?",
    a: "Yes. During the introductory campaign there are no listing charges and no card is needed. If paid options are introduced later, existing listings will not be charged without your explicit agreement.",
  },
  {
    q: "Do you guarantee customers or sales?",
    a: "No. Arizona helps customers discover your business, but we do not promise customers, sales or earnings, and we do not display invented statistics to suggest otherwise.",
  },
  {
    q: "How long does review take?",
    a: "A person reviews every listing. You will be notified when it is approved or if something needs correcting, and nothing appears publicly until then.",
  },
  {
    q: "Which contact details become public?",
    a: "Only what you choose. The phone number and email you add to your profile are shown publicly; leave a field blank to keep it private.",
  },
  {
    q: "Can I edit my listing later?",
    a: "Yes. Approved owners manage their own details from the partner dashboard. Changes to published details are re-checked where needed.",
  },
  {
    q: "I sent my details on WhatsApp. Can you set it up for me?",
    a: "Our team can prepare the listing from details you send with your authorisation. You will always see the profile before it is published, and you can claim it to manage it yourself afterwards.",
  },
];

export default function BusinessLandingPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <header className="mx-auto max-w-3xl text-center">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Free introductory campaign
        </p>
        <h1 className="mt-4 text-[clamp(1.85rem,4vw,2.7rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-ink">
          Get Your Business Discovered
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-[14.5px] leading-relaxed text-ink-muted">
          List your business on Arizona for free and help customers discover what you offer. A professional profile,
          local discovery and enquiries that reach you, without a listing fee during this campaign.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link href="/partner/register" className="inline-flex h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-[13.5px] font-semibold text-accent-ink hover:bg-accent-hover">
            List Your Business Free
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link href="#how-it-works" className="inline-flex h-11 items-center rounded-full border border-line px-5 text-[13.5px] font-semibold text-ink-soft hover:border-line-strong hover:text-ink">
            How It Works
          </Link>
        </div>
        <p className="mt-3 text-[12px] text-ink-muted">No listing charges. No promise of customers, sales or earnings.</p>
      </header>

      <section aria-labelledby="why-heading" className="mt-12">
        <h2 id="why-heading" className="text-[1.35rem] font-extrabold text-ink">
          Why businesses join
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {BENEFITS.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rounded-2xl border border-line bg-surface p-4 shadow-e1">
              <Icon className="size-5 text-accent" aria-hidden="true" />
              <h3 className="mt-2.5 text-[14.5px] font-bold text-ink">{title}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="how-heading" id="how-it-works" className="mt-12 scroll-mt-28">
        <h2 id="how-heading" className="text-[1.35rem] font-extrabold text-ink">
          How it works
        </h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-line bg-surface p-4">
              <span className="grid size-7 place-items-center rounded-full bg-accent text-[12px] font-bold text-accent-ink">{index + 1}</span>
              <h3 className="mt-2.5 text-[14px] font-bold text-ink">{step.title}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <article className="rounded-2xl border border-line bg-surface p-4">
            <Camera className="size-5 text-accent" aria-hidden="true" />
            <h3 className="mt-2 text-[14px] font-bold text-ink">Showcase products and services</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
              Add the products and services you offer, with prices only where you set them. Nothing is invented for you.
            </p>
          </article>
          <article className="rounded-2xl border border-line bg-surface p-4">
            <CalendarCheck className="size-5 text-accent" aria-hidden="true" />
            <h3 className="mt-2 text-[14px] font-bold text-ink">Enquiries and bookings</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
              Where your category supports it, customers can send an enquiry or request a booking, and you answer from
              the dashboard.
            </p>
          </article>
        </div>
      </section>

      <section aria-labelledby="included-heading" className="mt-12">
        <h2 id="included-heading" className="text-[1.35rem] font-extrabold text-ink">
          What the free listing includes
        </h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {INCLUDED.map(item => (
            <li key={item} className="flex items-start gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-[13px] text-ink-soft">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="categories-heading" className="mt-12">
        <h2 id="categories-heading" className="text-[1.35rem] font-extrabold text-ink">
          Who can list
        </h2>
        <p className="mt-1 text-[13px] text-ink-muted">Legitimate local businesses and independent professionals, including:</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {CATEGORIES.map(item => (
            <li key={item} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] text-ink-soft">
              <MapPin className="size-3.5 text-accent" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="faq-heading" className="mt-12">
        <h2 id="faq-heading" className="text-[1.35rem] font-extrabold text-ink">
          Questions owners ask
        </h2>
        <div className="mt-4 space-y-2">
          {FAQ.map(item => (
            <details key={item.q} className="group rounded-2xl border border-line bg-surface p-4">
              <summary className="cursor-pointer list-none text-[13.5px] font-semibold text-ink marker:hidden">
                {item.q}
              </summary>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-3xl border border-line bg-surface p-6 text-center shadow-e1">
        <Search className="mx-auto size-6 text-accent" aria-hidden="true" />
        <h2 className="mt-2.5 text-[1.25rem] font-extrabold text-ink">Ready to be discovered?</h2>
        <p className="mx-auto mt-1.5 max-w-lg text-[13px] leading-relaxed text-ink-muted">
          Four short steps, reviewed by a person. You can stop at any point and come back to it.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2.5">
          <Link href="/partner/register" className="inline-flex h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-[13.5px] font-semibold text-accent-ink hover:bg-accent-hover">
            List Your Business Free
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link href="/help" className="inline-flex h-11 items-center rounded-full border border-line px-5 text-[13.5px] font-semibold text-ink-soft hover:border-line-strong hover:text-ink">
            Talk to us first
          </Link>
        </div>
      </section>
    </div>
  );
}
