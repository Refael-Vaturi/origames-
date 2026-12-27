import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen } from "lucide-react";

// ORIFOE is a self-contained three.js page in public/games/orifoe.
// It runs in a same-origin iframe so pointer lock and its own key handling work.
const OrifoeGame = () => (
  <div className="fixed inset-0 bg-black">
    <Helmet>
      <title>ORIFOE — 3D Battle Royale, Play Free Online | Ori Games</title>
      <meta
        name="description"
        content="Drop onto the island with 29 bots, gather wood, stone and metal, build walls and ramps, and be the last one standing. Free in the browser."
      />
      <link rel="canonical" href="https://origames.lovable.app/orifoe" />
    </Helmet>
    <iframe
      src="/games/orifoe/index.html"
      title="ORIFOE"
      className="h-full w-full border-0"
      allow="fullscreen; autoplay"
    />
    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 text-xs">
      <Link to="/" className="inline-flex items-center gap-1 rounded-md bg-black/60 px-3 py-1 text-white/80 hover:text-white">
        <ArrowLeft className="h-3 w-3" /> Ori Games
      </Link>
      <Link to="/guides/orifoe" className="inline-flex items-center gap-1 rounded-md bg-black/60 px-3 py-1 text-white/80 hover:text-white">
        <BookOpen className="h-3 w-3" /> How to play
      </Link>
    </div>
  </div>
);

export default OrifoeGame;
