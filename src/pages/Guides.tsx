import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen } from "lucide-react";
import { guides } from "@/content/guides";

const Guides = () => {
  return (
    <div className="min-h-screen bg-background text-foreground py-8 px-4">
      <Helmet>
        <title>Game Guides & Strategy — Ori Games</title>
        <meta
          name="description"
          content="In-depth guides for every Ori Games title: how to play, scoring systems, strategy tips and answers to common questions for Iron Dome, Fake It Fast, CityFind and more."
        />
        <link rel="canonical" href="https://origames.lovable.app/guides" />
      </Helmet>

      <div className="max-w-4xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <header className="mb-8">
          <h1 className="font-display text-4xl font-bold mb-3 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-primary" /> Game Guides
          </h1>
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            Every game on Ori Games has its own scoring logic, failure states and skill ceiling. These guides
            explain how each one actually works — the rules, what the score really measures, and the strategy
            habits that separate a first run from a good one. They are written by the people who build the
            games and updated as the games change.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          {guides.map((g) => (
            <Link
              key={g.slug}
              to={`/guides/${g.slug}`}
              className="block rounded-xl border border-border bg-card p-5 hover:border-primary transition-colors"
            >
              <div className="text-xs uppercase tracking-wide text-primary mb-1">{g.category}</div>
              <h2 className="font-display text-xl font-bold mb-2">{g.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{g.tagline}</p>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-sm text-muted-foreground">
          Looking for something else? Read our{" "}
          <Link to="/faq" className="underline">
            frequently asked questions
          </Link>{" "}
          or{" "}
          <Link to="/contact" className="underline">
            contact us
          </Link>
          .
        </div>
      </div>
    </div>
  );
};

export default Guides;
