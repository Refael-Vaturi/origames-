import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Gamepad2, Search, Settings, ShieldCheck, Users, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useOnlinePresence } from '@/hooks/useOnlinePresence';
import { playClick } from '@/hooks/useSound';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import LanguageSelector from '@/components/LanguageSelector';
import AnnouncementBanner from '@/components/AnnouncementBanner';
import BottomNav from '@/components/BottomNav';
import GameArtwork from '@/components/GameArtwork';
import { findGames, gameCatalog, type GameCategory } from '@/games/arcade/catalog';
import { guides } from '@/content/guides';
import logo from '@/assets/ori-games-logo.png';

export default function PortalScreen() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { t, tf } = useLanguage();
  const { isAdmin } = useIsAdmin();
  useOnlinePresence({ track: !!user });
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GameCategory | 'all'>('all');
  const [featuredId, setFeaturedId] = useState('iron-dome');
  const featured = gameCatalog.find(game => game.id === featuredId) ?? gameCatalog[0];
  const games = findGames(query, category);
  const openGame = (id: string) => { playClick(); navigate(`/${id}`); };
  const categories: (GameCategory | 'all')[] = ['all', 'action', 'puzzle', 'racing', 'social'];
  return <div className="portal-page min-h-screen flex flex-col bg-background">
    <header className="portal-header flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
      <Link to="/" className="flex items-center gap-3 shrink-0" aria-label="Ori Games">
        <img src={logo} alt="" className="h-12 w-12 object-contain" />
        <h1 className="font-display text-2xl font-bold text-foreground">Ori Games<span className="block text-xs font-medium text-muted-foreground">{t('portal.allGames')} · {gameCatalog.length}</span></h1>
      </Link>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" asChild><Link to="/guides"><BookOpen className="h-4 w-4" />{t('portal.guides')}</Link></Button>
        <LanguageSelector />
        {isAdmin && <Button variant="ghost" size="icon" aria-label={t('portal.admin')} onClick={() => navigate('/admin')}><ShieldCheck /></Button>}
        <Button variant="ghost" size="icon" aria-label={t('settings.title')} onClick={() => navigate('/settings')}><Settings /></Button>
        <Button variant="outline" size="sm" className="hidden sm:inline-flex max-w-48 truncate" onClick={() => navigate(user ? '/profile' : '/auth')}>{user ? profile?.display_name || t('nav.me') : t('welcome.login')}</Button>
      </div>
    </header>
    <AnnouncementBanner />
    <main className="w-full px-4 pb-28 sm:px-6">
      <section className="portal-featured relative mt-5 overflow-hidden" aria-label={t('portal.featured')}>
        <GameArtwork gameId={featured.id} className="portal-featured-art" priority />
        <div className="portal-featured-shade" />
        <div className="relative z-10 flex min-h-80 flex-col justify-end gap-3 p-5 sm:min-h-96 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-accent"><Gamepad2 className="h-4 w-4" />{t('portal.featured')}<span className="text-muted-foreground">/</span>{t(`portal.category.${featured.category}`)}</div>
          <h2 className="max-w-lg font-display text-4xl font-bold leading-tight text-foreground sm:text-5xl">{featured.name}</h2>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{t(featured.descriptionKey)}</p>
          <Button className="mt-1 w-fit" onClick={() => openGame(featured.id)}>{t('portal.playNow')}<ArrowUpRight className="h-5 w-5" /></Button>
          <div className="mt-3 flex gap-2" aria-label={t('portal.featured')}>
            {['iron-dome', 'fake-it-fast', 'velocity-drift'].map(id => <Button key={id} variant="ghost" size="sm" onClick={() => setFeaturedId(id)} aria-label={gameCatalog.find(game => game.id === id)?.name} aria-pressed={featuredId === id} className={`h-7 w-10 p-0 ${featuredId === id ? 'text-primary' : 'text-muted-foreground'}`}><span className={`h-1 w-7 rounded-full ${featuredId === id ? 'bg-primary' : 'bg-border'}`} /></Button>)}
          </div>
        </div>
      </section>
      <section className="pt-7" aria-labelledby="games-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div><h2 id="games-heading" className="text-xl font-display font-bold">{t('portal.allGames')}</h2><p className="mt-1 text-xs text-muted-foreground" aria-live="polite">{tf('portal.gamesCount', { count: games.length })}</p></div>
          <div className="relative w-full sm:w-72"><Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-muted-foreground" /><Input value={query} onChange={event => setQuery(event.target.value)} placeholder={t('portal.browseGames')} aria-label={t('portal.browseGames')} className="h-10 bg-card ps-9 pe-10" />{query && <Button variant="ghost" size="icon" className="absolute end-0 top-0 h-10 w-10" aria-label={t('portal.clearSearch')} onClick={() => setQuery('')}><X className="h-4 w-4" /></Button>}</div>
        </div>
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1" aria-label={t('portal.allGames')}>
          {categories.map(item => <Button key={item} variant={category === item ? 'secondary' : 'outline'} size="sm" aria-pressed={category === item} onClick={() => setCategory(item)} className="shrink-0 h-9">{t(`portal.category.${item}`)}</Button>)}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {games.map((game, index) => <Link key={game.id} to={`/${game.id}`} onClick={playClick} className="portal-game group relative overflow-hidden rounded-lg border border-border bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <GameArtwork gameId={game.id} className="aspect-[4/3]" priority={index < 4} />
            <div className="p-3 sm:p-4"><div className="flex items-start justify-between gap-2"><h3 className="font-display text-sm font-bold leading-snug sm:text-base">{game.name}</h3><ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" /></div><div className="mt-2 flex items-center justify-between gap-1 text-xs text-muted-foreground"><span>{t(`portal.category.${game.category}`)}</span><span className="flex items-center gap-1">{game.category === 'social' ? <Users className="h-3 w-3" /> : <Gamepad2 className="h-3 w-3" />}{game.category === 'social' ? '3+' : '1'}</span></div></div>
          </Link>)}
        </div>
        {games.length === 0 && <div className="py-16 text-center"><Search className="mx-auto mb-3 h-8 w-8 text-muted-foreground" /><p className="text-muted-foreground">{t('portal.noGames')}</p><Button variant="link" onClick={() => {setQuery(''); setCategory('all');}}>{t('portal.allGames')}</Button></div>}
      </section>
      <section className="my-8 flex flex-wrap items-center justify-between gap-4 border-y border-border py-6">
        <div className="flex items-center gap-3"><BookOpen className="h-7 w-7 text-accent" /><div><h2 className="font-display font-bold">{t('portal.guides')}</h2><p className="mt-1 text-sm text-muted-foreground">{t('portal.guidesDescription')}</p></div></div>
        <Button variant="outline" asChild><Link to="/guides">{t('portal.guides')}<ArrowUpRight className="h-4 w-4" /></Link></Button>
      </section>
      <section className="mb-8 max-w-3xl" aria-labelledby="about-heading">
        <h2 id="about-heading" className="font-display text-xl font-bold">{t('portal.aboutHeading')}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t('portal.aboutText1')}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t('portal.aboutText2')}</p>
      </section>
      <section className="mb-10" aria-labelledby="howto-heading">
        <h2 id="howto-heading" className="font-display text-xl font-bold">{t('portal.howToHeading')}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {guides.map(g => <li key={g.slug} className="rounded-lg border border-border bg-card p-4">
            <h3 className="font-display font-bold">{g.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{g.tagline}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              <Link to={g.playPath} onClick={playClick} className="font-semibold text-primary hover:underline">{t('portal.playNow')}</Link>
              <Link to={`/guides/${g.slug}`} className="text-muted-foreground hover:text-foreground hover:underline">{t('portal.howToPlay')}</Link>
            </div>
          </li>)}
        </ul>
      </section>
      <footer className="flex flex-wrap justify-between gap-4 text-xs text-muted-foreground"><span>© {new Date().getFullYear()} Ori Games</span><div className="flex flex-wrap gap-x-4 gap-y-3">{[['/guides','portal.guides'],['/faq','portal.faq'],['/about','portal.about'],['/contact','portal.contact'],['/privacy-policy','portal.privacyPolicy'],['/terms','portal.terms']].map(([to,key])=><Link key={to} to={to} className="hover:text-primary">{t(key)}</Link>)}</div></footer>
    </main>
    <BottomNav />
  </div>;
}
