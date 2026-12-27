import fake from '@/assets/logo-fake-it-fast.png';
import iron from '@/assets/logo-iron-dome.png';
import clicker from '@/assets/logo-clicker.png';
import color from '@/assets/logo-color-identify.png';
import city from '@/assets/logo-city-find.png';
import drift from '@/assets/logo-velocity-drift.png';
import cyber from '@/assets/logo-cyber-shield.png';
import fruit from '@/assets/logo-fruit-merge.png';
import tycoon from '@/assets/logo-merge-tycoon.png';
import wobble from '@/assets/logo-wobble-race.png';
import rope from '@/assets/logo-rope-swing.png';

export type GameCategory = 'action' | 'puzzle' | 'racing' | 'social';
export const gameCatalog = [
  { id: 'iron-dome', name: 'Iron Dome', category: 'action', image: iron, tone: 'cyan', descriptionKey: 'portal.ironDomeDesc' },
  { id: 'fake-it-fast', name: 'Fake It Fast', category: 'social', image: fake, tone: 'pink', descriptionKey: 'portal.fakeItFastDesc' },
  { id: 'city-find', name: 'CityFind', category: 'puzzle', image: city, tone: 'green', descriptionKey: 'cityFind.tagline' },
  { id: 'velocity-drift', name: 'Velocity Drift', category: 'racing', image: drift, tone: 'red', descriptionKey: 'velocityDrift.tagline' },
  { id: 'gravity-flip', name: 'Gravity Flip', category: 'action', tone: 'cyan', descriptionKey: 'gravityFlip.tagline' },
  { id: 'rhythm-blade', name: 'Rhythm Blade', category: 'action', tone: 'pink', descriptionKey: 'rhythmBlade.tagline' },
  { id: 'cyber-shield', name: 'Cyber Shield', category: 'action', image: cyber, tone: 'cyan', descriptionKey: 'cyberShield.tagline' },
  { id: 'fruit-merge', name: 'Fruit Merge', category: 'puzzle', image: fruit, tone: 'pink', descriptionKey: 'fruitMerge.tagline' },
  { id: 'merge-tycoon', name: 'Merge Tycoon', category: 'puzzle', image: tycoon, tone: 'yellow', descriptionKey: 'mergeTycoon.tagline' },
  { id: 'wobble-race', name: 'Wobble Race', category: 'racing', image: wobble, tone: 'yellow', descriptionKey: 'wobbleRace.tagline' },
  { id: 'rope-swing', name: 'Rope Swing Tumble', category: 'action', image: rope, tone: 'cyan', descriptionKey: 'ropeSwing.tagline' },
  { id: 'word-ladder', name: 'Word Ladder', category: 'puzzle', tone: 'green', descriptionKey: 'wordLadder.intro' },
  { id: 'daily-trivia', name: 'Daily Trivia', category: 'puzzle', tone: 'yellow', descriptionKey: 'dailyTrivia.intro' },
  { id: 'color-identify', name: 'Identify the Color', category: 'puzzle', image: color, tone: 'pink', descriptionKey: 'portal.colorDesc' },
  { id: 'clicker', name: 'Clicker', category: 'action', image: clicker, tone: 'yellow', descriptionKey: 'portal.clickerDesc' },
  { id: 'orifoe', name: 'ORIFOE', category: 'action', tone: 'pink', descriptionKey: 'orifoe.tagline' },
  { id: 'slipper-escape', name: 'Roach vs Slipper', category: 'action', tone: 'yellow', descriptionKey: 'slipperEscape.tagline' },
] as const;
export type CatalogGame = typeof gameCatalog[number];
export function findGames(query: string, category: GameCategory | 'all' = 'all') {
  const normalized = query.trim().toLocaleLowerCase();
  return gameCatalog.filter(game => (category === 'all' || game.category === category) && game.name.toLocaleLowerCase().includes(normalized));
}
