import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { faqs } from "@/content/faq";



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
