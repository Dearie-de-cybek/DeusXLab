import type { Metadata } from "next";
import { getSite } from "@/lib/store";
import { buildPageMetadata } from "@/lib/seo";
import SetTheme from "@/components/SetTheme";
import { TLink } from "@/components/PageTransition";

const DESCRIPTION = "What this website collects through its contact form and analytics, who processes it, how long it is kept and how to ask for deletion.";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return buildPageMetadata({
    site,
    pathname: "/privacy",
    title: "Privacy",
    socialTitle: `Privacy / ${site.identity.name}`,
    description: DESCRIPTION,
  });
}

/** Every statement here describes the code: lib/mail.ts, contact/actions.ts and lib/analytics*.ts. Change them together. */
export default async function PrivacyPage() {
  const { identity } = await getSite();
  const email = identity.contactEmail || process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

  return (
    <div className="pg">
      <SetTheme theme="light" label="Privacy" />
      <header className="pg-head">
        <p className="mono">Last updated 18 December 2026</p>
        <h1 className="pg-title">
          <span className="mask">
            <span>Privacy</span>
          </span>
        </h1>
        <p className="pg-lead">What this website collects, who processes it and how to have it deleted. It covers this website only, not our apps.</p>
      </header>

      <div className="pv">
        <h2>Who we are</h2>
        <p>This website is run by {identity.name}, referred to here as &ldquo;we&rdquo;.</p>

        <h2>Contact form</h2>
        <p>When you send an enquiry, the form sends us:</p>
        <ul>
          <li>your name and, if you give it, your company;</li>
          <li>how to reach you (email, phone or WhatsApp) and the address or number;</li>
          <li>what you need help with, when you want to start, the best time to reach you and your message;</li>
          <li>the date and time you sent it.</li>
        </ul>
        <p>
          The website passes this to Resend, an email delivery service, which emails it to us. Your name is in the subject line and, if you chose email, our
          reply goes to the address you gave. The website does not keep its own copy. The email stays with us and in the records of the email services that
          carry it.
        </p>
        {process.env.GEMINI_API_KEY && (
        <p>
          The form also has an optional box to describe your project in your own words. If you press &ldquo;Sort it for me&rdquo;, the website sends that text
          to Google&rsquo;s Gemini API, which picks the matching choices on the form. Your name and contact details are not sent unless you type them in that
          box. We ask Google not to store the request. Nothing reaches us until you send the enquiry.
        </p>
        )}
        <p>To limit spam, your IP address is held temporarily in the server&rsquo;s memory to count recent messages. It is not added to the enquiry.</p>

        <h2>Analytics and error reports</h2>
        <p>We use PostHog, hosted in the United States, to see how the site is used and to find faults. PostHog processes this data for us:</p>
        <ul>
          <li>pages viewed and the referring page, without the query string or anything after &ldquo;#&rdquo;;</li>
          <li>campaign tags in a link, such as utm_source;</li>
          <li>browser, operating system, device type, screen size, language and time zone;</li>
          <li>your IP address, sent with each request, and the approximate location worked out from it;</li>
          <li>the fact that an enquiry was sent, with nothing you typed into the form;</li>
          <li>
            errors in the page (exceptions): the type of error, where in the code it happened and the error message, with email addresses and long numbers
            removed and the message shortened;
          </li>
          <li>your answers, if we run a feedback survey and you choose to reply.</li>
        </ul>
        <p>
          Analytics is cookieless: it sets no cookies, and the random ID it uses is held only in memory, so it changes each time the page is loaded again. If
          a feedback survey is shown, your browser&rsquo;s local storage may record that you have seen it. We do not record sessions or clicks and do not
          build visitor profiles.
        </p>
        <p>Analytics data is kept for 1 year.</p>

        <h2>Hosting</h2>
        <p>
          The site is hosted by Vercel and delivered through Cloudflare. Like any web host, they process your IP address and request details to serve pages
          and protect the site.
        </p>

        <h2>Asking for deletion</h2>
        <p>
          To ask what we hold about you, or to have it deleted or corrected,{" "}
          {email ? (
            <>
              email <a href={`mailto:${email}`}>{email}</a> or{" "}
            </>
          ) : null}
          send us a message through the <TLink href="/contact">contact form</TLink> saying what you want. We can delete your enquiry emails. Analytics data
          carries no name or email address, so we usually cannot tell which entries are yours.
        </p>
      </div>
    </div>
  );
}
