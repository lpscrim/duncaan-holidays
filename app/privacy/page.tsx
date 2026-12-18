import type { Metadata } from "next";
import { getContactEmail } from "@/lib/contact";
import { getSiteConfig } from "@/lib/data";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Dun Caan Holidays uses and looks after your personal information.",
  alternates: { canonical: "/privacy" },
};

const LAST_UPDATED = "17 December 2026";

const linkClass = "underline underline-offset-4";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export default async function PrivacyPage() {
  const config = await getSiteConfig();
  const siteName = config.site_name || "Dun Caan Holidays";
  const email = getContactEmail(config);
  const emailLink = <a href={`mailto:${email}`} className={linkClass}>{email}</a>;

  return (
    <main id="main-content" className="min-h-screen bg-background px-6 py-32 text-foreground">
      <div className="mx-auto max-w-3xl space-y-12 text-lg leading-relaxed">
        <header className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Privacy policy</h1>
          <p className="text-foreground/70">Last updated {LAST_UPDATED}</p>
          <p>
            {siteName} is run by Fiona and Richard on the Isle of Skye. We are responsible for the
            personal information you give us through this website. If you have any questions about
            it, email {emailLink}.
          </p>
        </header>

        <Section title="What we collect">
          <p>When you send us an enquiry or message, we collect:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>your name and email address</li>
            <li>your phone number and country, if you give them</li>
            <li>the property, dates and number of guests you ask about</li>
            <li>anything you write in your message</li>
          </ul>
          <p>Please don’t include sensitive details, such as health information, unless we need them for your stay.</p>
        </Section>

        <Section title="How we use it">
          <p>
            We use your details to reply to you, send you a confirmation of your enquiry, and arrange
            your stay. We do this because you have asked us to, as a step towards making a booking. For
            general questions, we rely on our legitimate interest in answering people who contact us.
          </p>
          <p>If you book, we also keep the records we need by law, such as for tax.</p>
          <p>We don’t sell your details or use them for marketing.</p>
        </Section>

        <Section title="Who else handles it">
          <p>We use these companies to run the website and our email:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Vercel, which hosts the website and counts visits</li>
            <li>Resend, which delivers messages sent through our forms</li>
            <li>Google, which provides our email and the maps on our property pages</li>
            <li>Cloudinary, which stores and delivers our photos</li>
          </ul>
          <p>
            Some of them may handle information outside the UK. Where they do, they are expected to
            protect it using safeguards recognised by UK law. If you book through Airbnb, its own
            privacy policy applies.
          </p>
        </Section>

        <Section title="How long we keep it">
          <p>
            We keep enquiries only for as long as we need them, and review them at least once a year to
            delete those we no longer need. If you stay with us, we keep booking and payment records for
            as long as tax law requires, usually up to six years.
          </p>
        </Section>

        <Section title="Cookies and visitor statistics">
          <p>
            We use Vercel Web Analytics to see how many people visit and which pages they look at. It
            doesn’t use cookies or identify you.
          </p>
          <p>
            The website may set essential cookies that keep its login area secure. Our property pages
            show a Google map, and Google may set its own cookies or collect information such as your IP
            address when the map loads. You can read more in{" "}
            <a href="https://policies.google.com/privacy" className={linkClass} rel="noopener noreferrer" target="_blank">
              Google’s privacy policy
            </a>
            .
          </p>
        </Section>

        <Section title="Your rights">
          <p>
            You can ask us for a copy of the information we hold about you, or ask us to correct it,
            delete it, limit how we use it or pass it to someone else. You can also object to how we use
            it. Email {emailLink} and we’ll reply within one month. It’s free.
          </p>
          <p>
            If you’re unhappy with how we’ve handled your information, please tell us first so we can put
            it right. You can also complain to the Information Commissioner’s Office at{" "}
            <a href="https://ico.org.uk/make-a-complaint/" className={linkClass} rel="noopener noreferrer" target="_blank">
              ico.org.uk
            </a>
            .
          </p>
        </Section>

        <Section title="Changes to this policy">
          <p>If we change how we use your information, we’ll update this page and the date at the top.</p>
        </Section>
      </div>
    </main>
  );
}
