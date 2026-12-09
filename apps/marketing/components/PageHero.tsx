import { checker, diamonds } from "./patterns";

type Props = {
  n: string;
  kicker: string;
  title: React.ReactNode;
  lede: string;
  a: string;
  b: string;
  solid: string;
  diamond?: boolean;
};

/** Sub-page hero: copy on the left, a square collage with the page number on the right. */
export default function PageHero({ n, kicker, title, lede, a, b, solid, diamond }: Props) {
  return (
    <section className="phero">
      <div className="phero-copy">
        <p className="eyebrow mono"><span className="sq" style={{ background: solid }} />{n} / {kicker}</p>
        <h1>{title}</h1>
        <p className="lede">{lede}</p>
      </div>
      <div className="collage" aria-hidden>
        <span className="c1" style={{ backgroundImage: diamond ? diamonds(a, b) : checker(a, b) }} />
        <span className="c2" style={{ background: solid }}><b>{n}</b></span>
        <span className="c3" style={{ backgroundImage: checker(b, a, "#131313", 31) }} />
      </div>
    </section>
  );
}
