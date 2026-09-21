import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Play } from "lucide-react";
import { getGuide, guides } from "@/content/guides";
import { Button } from "@/components/ui/button";

const GuideDetail = () => {
  const { slug = "" } = useParams();
  const guide = getGuide(slug);

  if (!guide) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-4 px-4">
        <h1 className="font-display text-2xl font-bold">Guide not found</h1>
        <Link to="/guides" className="underline text-muted-foreground">
          Browse all guides
        </Link>
      </div>
    );
  }

  const related = guides.filter((g) => g.slug !== guide.slug).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: `${guide.title} — How to Play, Tips and Strategy`,
        description: guide.tagline,
        dateModified: guide.updated,
        author: { "@type": "Organization", name: "Ori Games" },
        publisher: { "@id": "https://origames.lovable.app/#organization" },
        mainEntityOfPage: `https://origames.lovable.app/guides/${guide.slug}`,
      },
      {
        "@type": "FAQPage",
        mainEntity: guide.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-8 px-4">
      <Helmet>
        <title>{`${guide.title} Guide — How to Play, Tips & Strategy | Ori Games`}</title>
        <meta name="description" content={`${guide.title}: ${guide.tagline} Full rules, scoring explained, strategy tips and FAQ.`} />
        <link rel="canonical" href={`https://origames.lovable.app/guides/${guide.slug}`} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="max-w-3xl mx-auto">
        <Link to="/guides" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" /> All guides
        </Link>

        <article className="space-y-6 leading-relaxed">
          <header>
            <div className="text-xs uppercase tracking-wide text-primary mb-2">{guide.category}</div>
            <h1 className="font-display text-4xl font-bold mb-2">{guide.title} — Complete Guide</h1>
            <p className="text-muted-foreground">{guide.tagline}</p>
            <p className="text-xs text-muted-foreground mt-2">Last updated: {guide.updated}</p>
          </header>

          {guide.intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}

          <Link to={guide.playPath}>
            <Button variant="hero" size="lg" className="gap-2">
              <Play className="w-4 h-4" /> Play {guide.title}
            </Button>
          </Link>

          <section>
            <h2 className="font-display text-2xl font-bold mt-8 mb-3">How to play</h2>
            <ol className="list-decimal ps-6 space-y-2">
              {guide.howToPlay.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold mt-8 mb-3">Strategy tips</h2>
            <ul className="list-disc ps-6 space-y-2">
              {guide.tips.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold mt-8 mb-3">Frequently asked questions</h2>
            <div className="space-y-4">
              {guide.faq.map((f, i) => (
                <div key={i}>
                  <h3 className="font-semibold">{f.q}</h3>
                  <p className="text-muted-foreground">{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl font-bold mt-8 mb-3">More guides</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {related.map((g) => (
                <Link
                  key={g.slug}
                  to={`/guides/${g.slug}`}
                  className="rounded-lg border border-border bg-card p-4 hover:border-primary transition-colors"
                >
                  <div className="font-semibold">{g.title}</div>
                  <div className="text-sm text-muted-foreground">{g.tagline}</div>
                </Link>
              ))}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};

export default GuideDetail;
