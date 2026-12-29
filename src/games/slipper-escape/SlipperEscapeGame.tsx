import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen } from "lucide-react";

// "Roach vs Slipper" is a self-contained WebGL2 page in public/games/slipper-escape.
// It runs in a same-origin iframe so its own keyboard, touch and save handling work.
const SlipperEscapeGame = () => (
  <div className="fixed inset-0 bg-black">
    <Helmet>
      <title>Roach vs Slipper — Escape the Slipper in 100 Levels | Ori Games</title>
      <meta
        name="description"
        content="You are a cockroach with 30 seconds to grab 3 snacks and reach the hole in the wall before the slipper lands. 100 levels, free in the browser on phone and computer."
      />
      <link rel="canonical" href="https://origames.lovable.app/slipper-escape" />
    </Helmet>
    <iframe
      src="/games/slipper-escape/index.html"
      title="Roach vs Slipper"
      className="h-full w-full border-0"
      allow="fullscreen; autoplay"
    />
    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-2 text-xs">
      <Link to="/" className="inline-flex items-center gap-1 rounded-md bg-black/60 px-3 py-1 text-white/80 hover:text-white">
        <ArrowLeft className="h-3 w-3" /> Ori Games
      </Link>
      <Link to="/guides/slipper-escape" className="inline-flex items-center gap-1 rounded-md bg-black/60 px-3 py-1 text-white/80 hover:text-white">
        <BookOpen className="h-3 w-3" /> How to play
      </Link>
    </div>
  </div>
);

export default SlipperEscapeGame;
