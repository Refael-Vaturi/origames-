import { gameCatalog } from '@/games/arcade/catalog';
import { GravityFlipIcon, RhythmBladeIcon, WordLadderIcon, DailyTriviaIcon } from '@/components/game-icons';
import { cn } from '@/lib/utils';

const icons = { 'gravity-flip': GravityFlipIcon, 'rhythm-blade': RhythmBladeIcon, 'word-ladder': WordLadderIcon, 'daily-trivia': DailyTriviaIcon };
export default function GameArtwork({ gameId, className, priority = false }: { gameId: string; className?: string; priority?: boolean }) {
  const game = gameCatalog.find(item => item.id === gameId);
  if (!game) return null;
  const Icon = gameId in icons ? icons[gameId as keyof typeof icons] : null;
  return <div className={cn('game-artwork', `game-tone-${game.tone}`, className)} aria-hidden="true">
    <div className="game-artwork-grid" />
    {'image' in game ? <img src={game.image} alt="" loading={priority ? 'eager' : 'lazy'} decoding="async" className="game-artwork-image" /> : <div className="game-artwork-symbol">
      <svg viewBox="0 0 240 180" className="game-artwork-scene" fill="none">
        {gameId === 'gravity-flip' && <><path d="M10 25H230M10 155H230" stroke="currentColor" strokeWidth="5" />{Array.from({length:8},(_,i)=><path key={i} d={`M${20+i*27} 25l10 18 10-18M${20+i*27} 155l10-18 10 18`} fill="currentColor" opacity=".5" />)}<path d="M75 65C130 40 115 145 165 110" stroke="currentColor" strokeWidth="3" strokeDasharray="5 8" /></>}
        {gameId === 'rhythm-blade' && <><circle cx="120" cy="90" r="58" stroke="currentColor" opacity=".3" /><circle cx="120" cy="90" r="38" stroke="currentColor" strokeWidth="3" />{[0,90,180,270].map(angle=><rect key={angle} x="112" y="12" width="16" height="16" rx="3" fill="currentColor" transform={`rotate(${angle} 120 90)`} />)}</>}
        {gameId === 'word-ladder' && Array.from({length:15},(_,i)=><rect key={i} x={35+(i%5)*35} y={35+Math.floor(i/5)*37} width="29" height="29" rx="4" fill="currentColor" opacity={i<5?.7:.13} />)}
        {gameId === 'orifoe' && <><circle cx="120" cy="105" r="62" fill="currentColor" opacity=".18" /><circle cx="120" cy="105" r="40" stroke="currentColor" strokeWidth="3" strokeDasharray="6 6" /><path d="M40 40h120" stroke="currentColor" strokeWidth="2" strokeDasharray="4 6" opacity=".6" /><path d="M150 33h34l8 7-8 7h-34l-6-7z M162 40l-8 14h10l10-14z" fill="currentColor" /><path d="M104 120h32v-20l-16-12-16 12z" fill="currentColor" opacity=".75" /></>}
        {gameId === 'daily-trivia' && <><path d="M65 35h110v110H65z" stroke="currentColor" strokeWidth="3" /><path d="M82 58h76M82 77h50M82 108l10 10 18-22M123 110h34" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /></>}
      </svg>
      {Icon && <Icon className="game-artwork-icon" />}
    </div>}
  </div>;
}
