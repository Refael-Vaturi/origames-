import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const faqs = [
  {
    q: "What is Ori Games?",
    a: "Ori Games is a browser game portal built and maintained by an independent studio. It hosts fifteen original games — social deduction, missile defense, geography, rhythm, racing, merging and word puzzles — all playable directly in the browser with no download or install.",
  },
  {
    q: "Do I need to install anything?",
    a: "No. Every game runs in the browser on phone, tablet and desktop. You can also install the site as an app from your browser menu (Add to Home Screen) if you prefer a full-screen shortcut.",
  },
  {
    q: "Do I need an account?",
    a: "Most games can be played immediately without an account. Signing up with an email or a Google account saves your progress, scores, unlocked levels and friends list across devices.",
  },
  {
    q: "Is Ori Games free?",
    a: "Yes. All games and all levels are free to play. Optional credit packs exist in Iron Dome to speed up upgrades, but nothing in the game is locked behind them.",
  },
  {
    q: "Which languages are supported?",
    a: "Twenty: English, Hebrew, Arabic, Spanish, French, German, Portuguese, Russian, Chinese, Japanese, Korean, Hindi, Turkish, Italian, Polish, Dutch, Swedish, Thai, Vietnamese and Ukrainian. Right-to-left layouts are fully supported.",
  },
  {
    q: "How do multiplayer rooms work?",
    a: "In Fake It Fast, one player creates a room and shares a short code. Other players join with that code, through matchmaking, or from their friends list. Rooms support three to twelve players and run as many rounds as the host wants.",
  },
  {
    q: "Is it safe for children?",
    a: "The games are family-friendly and contain no violence beyond arcade-style effects. We collect the minimum data needed to run the games and do not use children's data for behavioural advertising. See our Privacy Policy for the full detail.",
  },
  {
    q: "How is my progress saved?",
    a: "Signed-in progress is stored on our servers and synced in real time, so switching from your phone to a computer keeps your levels, stars and credits intact. Guest progress is stored only in the current browser.",
  },
  {
    q: "How do I report a bug or suggest a game?",
    a: "Use the contact form. We read every message and most of the games in the portal started as a player suggestion.",
  },
  {
    q: "How often are new games added?",
    a: "The portal is actively developed. New games and reworks of existing ones ship regularly, and existing games receive balance and visual updates between releases.",
  },
  {
    q: "Why do I see ads?",
    a: "Advertising keeps every game free to play. Ads are also used for optional rewards, such as reviving a run in Iron Dome instead of spending credits.",
  },
  {
    q: "Can I delete my account and data?",
    a: "Yes. Contact us and we will delete your account and all associated gameplay data.",
  },
];

const FAQ = () => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-8 px-4">
      <Helmet>
        <title>FAQ — Ori Games</title>
        <meta
          name="description"
          content="Answers about Ori Games: accounts, saved progress, multiplayer rooms, supported languages, safety for children, ads and data deletion."
        />
        <link rel="canonical" href="https://origames.lovable.app/faq" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="max-w-3xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <h1 className="font-display text-4xl font-bold mb-3">Frequently Asked Questions</h1>
        <p className="text-muted-foreground mb-8">
          Everything players usually ask about accounts, progress, multiplayer and privacy on Ori Games.
        </p>

        <div className="space-y-6 leading-relaxed">
          {faqs.map((f, i) => (
            <div key={i}>
              <h2 className="text-xl font-semibold mb-1">{f.q}</h2>
              <p className="text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-sm text-muted-foreground">
          Still stuck? Read the{" "}
          <Link to="/guides" className="underline">
            game guides
          </Link>{" "}
          or{" "}
          <Link to="/contact" className="underline">
            send us a message
          </Link>
          .
        </div>
      </div>
    </div>
  );
};

export default FAQ;
