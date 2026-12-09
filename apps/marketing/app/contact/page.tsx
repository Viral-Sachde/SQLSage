import type { Metadata } from "next";
import Faq from "@/components/Faq";
import PageHero from "@/components/PageHero";
import TicketComposer from "@/components/TicketComposer";
import { C, GITHUB, ISSUES } from "@/lib/site";

export const metadata: Metadata = { title: "Contact" };

const CHANNELS: { t: string; d: string; href: string; cta: string; c: string }[] = [
  { t: "Issues", d: "Bugs, ideas and questions, in public where others can find the answer.", href: `${GITHUB}/issues`, cta: "Browse issues", c: C.pink },
  { t: "Source", d: "Read the code, star the repo, or open a pull request with a new adapter.", href: GITHUB, cta: "Open the repo", c: C.blue },
  { t: "Self-host guide", d: "Docker, environment variables and egress settings, all in the README.", href: `${GITHUB}#readme`, cta: "Read the guide", c: C.green },
];

export default function ContactPage() {
  return (
    <main>
      <PageHero
        n="04"
        kicker="CONTACT"
        title={<>Say hello. Or file a bug.</>}
        lede="SQLsage is built in the open, so the fastest way to reach us is where the work happens. Write it here, check the preview, and send it to GitHub."
        a={C.blue}
        b={C.cyan}
        solid={C.green}
      />

      <section className="psec pinkbg">
        <div className="card padcard">
          <TicketComposer issues={ISSUES} />
        </div>
      </section>

      <section className="psec">
        <div className="phead">
          <p className="mono kick">CHANNELS</p>
          <h2>Other ways in.</h2>
        </div>
        <div className="channels">
          {CHANNELS.map((ch, i) => (
            <a key={ch.t} href={ch.href} className="channel" style={{ ["--c" as string]: ch.c }}>
              <span className="mono cn">0{i + 1}</span>
              <b>{ch.t}</b>
              <p>{ch.d}</p>
              <span className="mono ccta">{ch.cta} ↗</span>
            </a>
          ))}
        </div>
      </section>

      <section className="psec yellowbg">
        <div className="phead">
          <p className="mono kick">FAQ</p>
          <h2>Asked before.</h2>
        </div>
        <Faq />
      </section>
    </main>
  );
}
