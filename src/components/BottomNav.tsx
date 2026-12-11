import { useState } from 'react';
import { Home, Gamepad2, Users, UserCircle } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { playClick } from '@/hooks/useSound';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import GameArtwork from '@/components/GameArtwork';
import { gameCatalog } from '@/games/arcade/catalog';

export default function BottomNav() {
  const [open,setOpen]=useState(false);
  const navigate=useNavigate();
  const {pathname}=useLocation();
  const {user}=useAuth();
  const {t}=useLanguage();
  const items=[{id:'home',icon:Home,label:'nav.home',route:'/'},{id:'play',icon:Gamepad2,label:'nav.play',route:''},{id:'friends',icon:Users,label:'nav.friends',route:'/friends'},{id:'profile',icon:UserCircle,label:'nav.me',route:'/profile'}];
  return <>
    <nav className="bottom-navigation fixed inset-x-0 bottom-0 z-50 px-3 pointer-events-none" aria-label={t('nav.home')}><div className="mx-auto flex w-full max-w-md items-center border border-border bg-card/95 px-2 py-2 backdrop-blur-xl pointer-events-auto rounded-lg shadow-card">
      {items.map(({id,icon:Icon,label,route}) => {const active=id==='play'?open:pathname===route; return <Button key={id} variant="ghost" aria-current={active?'page':undefined} aria-label={t(label)} onClick={()=>{playClick(); if(id==='play'){setOpen(true);return;}navigate(!user && id!=='home'?'/auth':route);}} className={`h-12 flex-1 flex-col gap-1 px-1 text-xs ${active?'bg-primary/10 text-primary':'text-muted-foreground'}`}><Icon className="h-5 w-5" /><span>{t(label)}</span></Button>;})}
    </div></nav>
    <Sheet open={open} onOpenChange={setOpen}><SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-lg bg-background"><SheetHeader><SheetTitle>{t('nav.chooseGame')}</SheetTitle></SheetHeader><div className="mx-auto mt-5 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{gameCatalog.map(game=><Link key={game.id} to={`/${game.id}`} onClick={()=>{playClick();setOpen(false);}} className="overflow-hidden rounded-lg border border-border bg-card hover:border-primary focus-visible:ring-2 focus-visible:ring-ring"><GameArtwork gameId={game.id} className="aspect-[4/3]" /><p className="px-3 py-3 text-sm font-display font-bold">{game.name}</p></Link>)}</div></SheetContent></Sheet>
  </>;
}
