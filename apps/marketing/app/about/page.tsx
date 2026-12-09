import type { Metadata } from "next";
import ArchStack from "@/components/ArchStack";
import OriginLog from "@/components/OriginLog";
import PageHero from "@/components/PageHero";
import Principles from "@/components/Principles";
import { checker } from "@/components/patterns";
import { C, GITHUB } from "@/lib/site";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <main>
      <PageHero
        n="02"
        kicker="ABOUT"
        title={<>We got tired of guessing why the database was slow.</>}
        lede="SQLsage started as one engineer's answer to a three-day hunt for a missing index. It became an agent that does that hunt for you, on any database, without touching a row."
        a={C.coral}
        b={C.teal}
        solid={C.pink}
        diamond
      />

      <section className="psec split">
        <div className="phead sticky">
          <p className="mono kick">ORIGIN</p>
          <h2>The story, as a commit log.</h2>
          <p>Six commits that explain why SQLsage works the way it does. Open any of them.</p>
        </div>
        <OriginLog />
      </section>

      <section className="psec yellowbg">
        <div className="phead">
          <p className="mono kick">PRINCIPLES</p>
          <h2>Six rules we don’t bend.</h2>
          <p>Each one is a constraint on the product, so we wrote them that way. Tap to flip.</p>
        </div>
        <Principles />
      </section>

      <section className="psec">
        <div className="phead">
          <p className="mono kick">UNDER THE HOOD</p>
          <h2>Five layers, one direction.</h2>
          <p>Requests flow down, answers flow up, and nothing flows into your database.</p>
        </div>
        <ArchStack />
      </section>

      <section className="psec">
        <div className="endcta" style={{ backgroundImage: checker(C.pink, C.orange) }}>
          <div className="final-box">
            <h2>Built in the open.</h2>
            <p className="final-sub">Read the code, file an issue, or write an adapter for your favourite database.</p>
            <div className="cta">
              <a className="btn btn-ink" href={GITHUB}>GitHub ↗</a>
              <a className="btn btn-line" href="/contact">Get in touch</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
