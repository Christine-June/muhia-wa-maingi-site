import { useEffect } from 'react';

// Plain-language privacy notice for the contact form (Kenya Data Protection Act, 2019).
// Have it reviewed by MWM Network / a lawyer and fill in the contact email in the admin page.
const UPDATED = '28 November 2026';

export default function Privacy() {
  useEffect(() => {
    document.title = 'Privacy Policy | Muhia Wa Maingi';
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-5 py-16 sm:py-24">
      <a href="/" className="text-sm font-medium text-brand-red hover:underline">
        ← Back to the website
      </a>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight text-brand-ink sm:text-5xl">Privacy Policy</h1>
      <p className="mt-3 text-sm text-brand-ink/50">Last updated: {UPDATED}</p>

      <div className="mt-10 space-y-8 leading-relaxed text-brand-ink/80 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-brand-ink">
        <section>
          <h2>Who we are</h2>
          <p>
            This website belongs to Muhia Wa Maingi and is operated by MWM Network LTD ("we", "us"), Kenya. We are the data
            controller for the personal data collected through this website, under the Data Protection Act, 2019.
          </p>
        </section>

        <section>
          <h2>What we collect</h2>
          <p>
            Only what you type into the contact form: your name, email address, brand or company (optional) and your message.
            We do not use advertising or tracking cookies, and we do not sell your data.
          </p>
        </section>

        <section>
          <h2>Why we collect it</h2>
          <p>
            Only to read and reply to your enquiry about partnerships, sponsorships or bookings. We will not add you to a
            mailing list or use your details for anything else without asking you first.
          </p>
        </section>

        <section>
          <h2>How long we keep it</h2>
          <p>
            Enquiries are kept for up to 12 months and then deleted automatically, or sooner if you ask us to delete them.
          </p>
        </section>

        <section>
          <h2>Who can see it</h2>
          <p>
            Only Muhia Wa Maingi and the MWM Network team. The website is hosted by trusted service providers (our hosting
            and code-storage providers) who store the data on our behalf and may keep it on servers outside Kenya, with
            appropriate safeguards.
          </p>
        </section>

        <section>
          <h2>Third-party content</h2>
          <p>
            Videos are embedded from YouTube and only load when you press play, using YouTube's privacy-enhanced mode. Fonts
            are loaded from Fontshare. These services may receive basic technical data such as your IP address under their own
            privacy policies.
          </p>
        </section>

        <section>
          <h2>Your rights</h2>
          <p>
            You have the right to be informed, to access your data, to have it corrected or deleted, and to object to its use.
            To exercise any of these, contact us using the details on the website. If you are unhappy with how we handle your
            data, you can complain to the Office of the Data Protection Commissioner (ODPC) at odpc.go.ke.
          </p>
        </section>

        <section>
          <h2>Security</h2>
          <p>
            The site uses HTTPS encryption, and enquiries can only be viewed by authorised people through a password-protected
            area.
          </p>
        </section>
      </div>
    </main>
  );
}
