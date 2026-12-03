import type { ReactNode } from "react";
import { Email, Fact } from "../components/Fact";
import { LEGAL, type LegalSlug } from "../lib/legal";
import { ISSUES_URL, PORTAL_URL, TRIAL_DAYS } from "../lib/product";
import { B, Code, List, Out, Part } from "./kit";

/*
 * The legal pages. Every fact about the app comes from its README's Privacy section and its source
 * (Product.swift, License.swift, Updates.swift, ClaudeAppUI.swift, PromptDelivery.swift, Places.swift) and
 * from the Polar products (checked 2026-12-02). Facts only the seller can give are `LEGAL` entries.
 */

const GITHUB_PRIVACY = "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement";
const POLAR_PRIVACY = "https://polar.sh/legal/privacy-policy";
const SUPPORT = "Application Support/ClawdIsland";

function Terms() {
  return (
    <>
      <p>
        These terms cover Clawd Island, the Mac app, and the license you buy for it. Clawd Island is made by{" "}
        <Fact value={LEGAL.seller} /> (“we”) and sold through Polar. By installing or using it, you agree to them.
      </p>
      <Part title="Trying it">
        <p>
          Clawd Island is free for {TRIAL_DAYS} days from the first time you open it, with everything in it. After that,
          the island shows only your latest session until you activate a license.
        </p>
      </Part>
      <Part title="Your license">
        <List>
          <li>
            <B>A one-time purchase.</B> You pay once. It isn't a subscription, and the license never expires.
          </li>
          <li>
            <B>For you, on your Macs.</B> A license is for the person who bought it. Its key activates Clawd Island on
            one, two or four Macs, depending on the license you chose at checkout.
          </li>
          <li>
            <B>Moving it.</B> To use the key on another Mac, remove it from the old one in Clawd Island's settings
            (Remove license from this Mac), or free that Mac in <Out href={PORTAL_URL}>Polar's customer portal</Out>.
          </li>
          <li>
            <B>Keep your key to yourself.</B> Don't share, sell or publish it, and don't work around the trial or the
            license check.
          </li>
        </List>
      </Part>
      <Part title="Paying">
        <p>
          Polar (polar.sh) sells Clawd Island for us as the merchant of record. It takes your payment, works out any
          sales tax or VAT, and sends your receipt and invoice, and its own terms of sale apply to the payment. Your
          key, receipts and invoices are in <Out href={PORTAL_URL}>Polar's customer portal</Out>: sign in with the email
          you bought with.
        </p>
      </Part>
      <Part title="Updates">
        <p>
          Clawd Island checks for a new version once a day and installs it at a quiet moment. You can turn the daily
          check off in Settings › About. Your license includes <Fact value={LEGAL.updates} />.
        </p>
      </Part>
      <Part title="No warranty">
        <p>
          Clawd Island is provided as it is. We work to keep it reliable, but we can't promise it's free of bugs, or
          that it keeps working with every future version of macOS, Claude Code or the Claude app, which can change
          without notice.
        </p>
      </Part>
      <Part title="Liability">
        <p>
          As far as the law allows, we aren't liable for indirect or consequential losses, such as lost work, data or
          profits, and our total liability is limited to what you paid for your license. Nothing in these terms takes
          away the rights you have as a consumer where you live.
        </p>
      </Part>
      <Part title="Changes and law">
        <p>
          If these terms change, we'll post the new version here with a new date. They follow the law of{" "}
          <Fact value={LEGAL.law} />, and if you're a consumer you keep the protections of the law where you live.
        </p>
        <p>
          Questions: <Email value={LEGAL.email} />.
        </p>
      </Part>
    </>
  );
}

function Privacy() {
  return (
    <>
      <p>
        Clawd Island has no account, no analytics and no tracking. Your Claude Code sessions stay on your Mac. This page
        lists everything that does leave it, from the app and from this website.
      </p>
      <p>
        <Fact value={LEGAL.seller} />, <Fact value={LEGAL.address} />, is responsible for the data on this page.
        Questions and requests: <Email value={LEGAL.email} />.
      </p>
      <Part title="What the app sends">
        <p>Clawd Island makes two network requests, and only these two.</p>
        <List>
          <li>
            <B>The update check.</B> Once a day, release builds ask clawdisland.sebthe.dev whether there's a new
            version. Like any web request, it carries your IP address and the app's version. This site is hosted by
            GitHub, and updates download from GitHub too. Turn the daily check off in Settings › About (Check for
            updates automatically).
          </li>
          <li>
            <B>Activating a license, once.</B> It sends your license key and this Mac's model identifier (like{" "}
            <Code>Mac14,6</Code>) to Polar, which sells the license. Removing the license tells Polar to free the key.
            Nothing else is ever sent, and nothing checks the license again. The license is kept in{" "}
            <Code>~/Library/{SUPPORT}/license.json</Code>, readable by you only.
          </li>
        </List>
        <p>
          Report a Problem… (in the island's menu and in Settings › About) opens GitHub's new-issue page in your
          browser, with the app's version, your macOS version and your Mac's model filled in. You see every field, and
          nothing is posted until you press Submit. Issues on GitHub are public.
        </p>
      </Part>
      <Part title="What stays on your Mac">
        <List>
          <li>
            <B>Your sessions.</B> Claude Code's hooks tell the island what your sessions are doing, over a socket on
            your Mac. The island keeps its session list (titles, folders, your last prompt and Claude's last reply) in{" "}
            <Code>~/Library/{SUPPORT}/sessions.json</Code>, so a restart doesn't lose quiet sessions. It never leaves
            your Mac.
          </li>
          <li>
            <B>Usage limits.</B> They come from Claude Code itself, never from your sign-in. Every 3 minutes Clawd
            Island runs your installed claude, hidden, as <Code>claude -p /usage</Code>: no model call, nothing counted
            against your limits, nothing saved. Claude Code uses its own sign-in; Clawd Island never reads, stores or
            sends it. In terminal sessions it also copies the numbers from Claude Code's status line to{" "}
            <Code>statusline.json</Code> in the same folder.
          </li>
          <li>
            <B>Transcripts.</B> For the usage forecast's “which session used the most”, Clawd Island reads only token
            counts (time, response id, model and usage, never the text) from Claude Code's transcripts in{" "}
            <Code>~/.claude/projects</Code> that changed in the current 5-hour window. Turning Forecast off in Settings
            › Usage stops it.
          </li>
          <li>
            <B>Clipboard.</B> A reply that can't be typed in is put on your clipboard, replacing what was there, so you
            can paste it.
          </li>
          <li>
            <B>Accessibility.</B> Clawd Island uses it only when you act in the island: to press the next-step choice
            you click, to open your session in the Claude app, or to put a reply you send from the island into that
            session's prompt box and press Send. It touches nothing else.
          </li>
          <li>
            <B>macOS's own live activities.</B> To move out of the way when macOS 27 grows its camera pill (AirDrop, a
            timer, a Shortcut, a call), Clawd Island reads the start and end lines of macOS's own live-activity log (
            <Code>liveactivitiesd</Code>, through <Code>log stream</Code>), on your Mac. It sees only an activity's id
            and the process that opened it, nothing about its content, and keeps nothing. AirPods are noticed when they
            appear as an audio device.
          </li>
          <li>
            <B>Places.</B> To recognise the networks you name in Settings › Places, Clawd Island reads how the network
            you're on is set up (its router, subnet, DHCP server, DNS servers and local domain), as macOS's network
            settings report them. It keeps only a one-way, salted fingerprint of that, in its settings on your Mac, and
            uses it only to apply your Places. The details themselves are never stored or sent, and no location access
            is needed.
          </li>
          <li>
            <B>StayAwake.</B> It's optional. Setting it up takes one macOS administrator prompt: you type your password
            into the system's own dialog, and Clawd Island never sees it.
          </li>
        </List>
      </Part>
      <Part title="This website">
        <p>
          No cookies, no analytics and no tracking scripts. Its fonts and images come from the site itself. It is hosted
          on GitHub Pages, so GitHub receives your IP address when you visit, as any web host would, and handles it
          under <Out href={GITHUB_PRIVACY}>GitHub's privacy statement</Out>. The download comes from GitHub too.
        </p>
      </Part>
      <Part title="Buying a license">
        <p>
          Polar sells Clawd Island for us as the merchant of record. At checkout you give your email, payment details
          and billing address to Polar, which handles them under <Out href={POLAR_PRIVACY}>its privacy policy</Out>.
          Polar shares your order with us: your name, email, billing address, any tax ID you entered, and what you
          bought. We use it only for your license, support and refunds, and we never see your full card number.
        </p>
        <p>If you write to us, we use your email and what you send only to answer you.</p>
      </Part>
      <Part title="Your choices">
        <p>
          What the app keeps stays on your Mac: deleting <Code>~/Library/{SUPPORT}</Code> removes the files above, and
          removing a place in Settings › Places removes its fingerprint. For what we hold about you (your order and your
          emails), you can ask for a copy, a correction or deletion, except what the law makes us keep, like invoices.
          Write to <Email value={LEGAL.email} />. In the EU or UK you can also complain to your data protection
          authority.
        </p>
        <p>If this policy changes, we'll post the new version here with a new date.</p>
      </Part>
    </>
  );
}

function Refunds() {
  return (
    <>
      <p>
        Clawd Island is free for {TRIAL_DAYS} days, so you can try all of it before you pay. If it still isn't right for
        you after buying, you can have your money back.
      </p>
      <Part title="Asking for a refund">
        <p>
          Write to <Email value={LEGAL.email} /> within <Fact value={LEGAL.refundWindow} /> of buying, with the email
          you bought with or your receipt number.
        </p>
        <p>
          Polar, which sells Clawd Island for us, pays the full price back to the card or account you paid with. How
          soon it shows depends on your bank. A refund ends the license, so please remove it from your Macs.
        </p>
      </Part>
      <Part title="In the EU">
        <p>
          If you live in the EU, you can withdraw from an online purchase within 14 days, without giving a reason. For
          digital content like a license, that right ends once delivery starts, but only if you agreed at checkout to
          get it right away and accepted that you lose the right. Otherwise, write to <Email value={LEGAL.email} />{" "}
          within 14 days of buying.
        </p>
      </Part>
    </>
  );
}

function Contact() {
  return (
    <>
      <Part title="Help">
        <p>
          <B>Bugs and ideas:</B> open an issue on <Out href={ISSUES_URL}>GitHub</Out>. Issues are public, so leave out
          anything private. In the app, Report a Problem… (in the island's menu and in Settings › About) opens the same
          form with the app's version, your macOS version and your Mac's model filled in.
        </p>
        <p>
          <B>Billing, refunds and private questions:</B> write to <Email value={LEGAL.email} />.
        </p>
      </Part>
      <Part title="Your license">
        <p>
          Your key, receipts and invoices are in <Out href={PORTAL_URL}>Polar's customer portal</Out>: sign in with the
          email you bought with. You can free a Mac there too, to move your key to another one.
        </p>
      </Part>
      <Part title="Legal notice">
        <p>Clawd Island is made by:</p>
        <address className="not-italic">
          <B>
            <Fact value={LEGAL.seller} />
          </B>
          <br />
          <Fact value={LEGAL.address} />
          <br />
          Company ID (IČO): <Fact value={LEGAL.companyId} />
          <br />
          Commercial register: <Fact value={LEGAL.register} />
          <br />
          Email: <Email value={LEGAL.email} />
        </address>
        <p>Payments are handled by Polar, the merchant of record.</p>
      </Part>
    </>
  );
}

export const PAGES: Record<LegalSlug, { title: string; body: () => ReactNode }> = {
  terms: { title: "Terms of use", body: Terms },
  privacy: { title: "Privacy policy", body: Privacy },
  refunds: { title: "Refunds", body: Refunds },
  contact: { title: "Contact", body: Contact },
};
