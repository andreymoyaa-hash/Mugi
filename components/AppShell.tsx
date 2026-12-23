'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Brand } from './Brand';
import { Icon, type IconName } from './Icon';
import { useApp, type Page } from './store';

const NAV: { page: Page; label: string; icon: IconName }[] = [
  { page: 'inicio', label: 'Inicio', icon: 'home' },
  { page: 'curso', label: 'Curso', icon: 'course' },
  { page: 'repasar', label: 'Repasar', icon: 'review' },
  { page: 'escribir', label: 'Escribir', icon: 'write' },
  { page: 'progreso', label: 'Progreso', icon: 'progress' },
];
/* La lección y la práctica pertenecen a Curso en la navegación. */
const section = (p: Page): Page => (p === 'leccion' || p === 'practica' || p === 'resultado' ? 'curso' : p === 'episodio' ? 'repasar' : p);

function NavList({ onPick }: { onPick?: () => void }) {
  const { route } = useApp();
  const cur = section(route.page);
  return (
    <ul className="nav-list">
      {NAV.map((n) => (
        <li key={n.page}>
          <a className="nav-item" href={'#/' + n.page} aria-current={cur === n.page ? 'page' : undefined} onClick={onPick} title={n.label}>
            <Icon name={n.icon} size={24} /><span className="nav-label">{n.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function SidebarFoot({ onPick }: { onPick?: () => void }) {
  const { route } = useApp();
  return (
    <div className="side-foot">
      <p className="tagline">Japonés, paso a paso.</p>
      <a className="nav-item" href="#/ajustes" aria-current={route.page === 'ajustes' ? 'page' : undefined} onClick={onPick} title="Ajustes">
        <Icon name="settings" size={24} /><span className="nav-label">Ajustes</span>
      </a>
    </div>
  );
}

/** Menú lateral del celular: foco atrapado, Escape cierra y el foco vuelve al botón que lo abrió. */
function Drawer({ open, onClose, opener }: { open: boolean; onClose: () => void; opener: React.RefObject<HTMLButtonElement | null> }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const el = ref.current!;
    const focusables = () => [...el.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      if (e.key === 'Tab') {
        const f = focusables(), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    const btn = opener.current;
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; btn?.focus(); };
  }, [open, onClose, opener]);
  if (!open) return null;
  return (
    <div className="drawer-wrap">
      <div className="drawer-scrim" onClick={onClose} aria-hidden="true" />
      <div className="drawer" role="dialog" aria-modal="true" aria-label="Menú" ref={ref}>
        <div className="drawer-head">
          <Brand onClick={onClose} />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar menú"><Icon name="close" /></button>
        </div>
        <nav aria-label="Secciones"><NavList onPick={onClose} /></nav>
        <SidebarFoot onPick={onClose} />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { route, toastMsg, sync } = useApp();
  const [drawer, setDrawer] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const focus = route.page === 'practica';
  useEffect(() => { setDrawer(false); }, [route.page]);
  return (
    <div className={'app' + (focus ? ' focus-mode' : '')}>
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <aside className="sidebar">
        <Brand />
        <nav aria-label="Secciones"><NavList /></nav>
        <SidebarFoot />
      </aside>
      <header className="mobile-top">
        <button type="button" ref={opener} className="icon-btn" onClick={() => setDrawer(true)} aria-label="Abrir menú" aria-expanded={drawer}><Icon name="menu" /></button>
        <Brand />
      </header>
      <Drawer open={drawer} onClose={() => setDrawer(false)} opener={opener} />
      <main id="contenido" className="main" tabIndex={-1}>
        {sync === 'sin-almacenamiento' && (
          <div className="notice warn" role="status"><Icon name="alert" /><span><b>Este navegador no permite guardar.</b> Podés estudiar, pero el progreso se pierde al cerrar. Exportalo desde Ajustes antes de salir.</span></div>
        )}
        {children}
      </main>
      <nav className="mobile-nav" aria-label="Secciones principales">
        {NAV.filter((n) => n.page !== 'inicio').map((n) => (
          <a key={n.page} href={'#/' + n.page} aria-current={section(route.page) === n.page ? 'page' : undefined}>
            <Icon name={n.icon} size={24} /><span>{n.label}</span>
          </a>
        ))}
      </nav>
      <div className="toast" role="status" aria-live="polite">{toastMsg && <span>{toastMsg}</span>}</div>
    </div>
  );
}

/** Encabezado de página: título real en HTML; la ciudad es una franja decorativa a la derecha. */
export function PageHeader({ title, sub, icon, children }: { title: ReactNode; sub?: ReactNode; icon?: IconName; children?: ReactNode }) {
  const { state } = useApp();
  const initial = (state.prefs.name || '').trim().charAt(0).toUpperCase();
  return (
    <header className="page-head">
      <div className="page-title">
        {icon && <Icon name={icon} size={36} className="title-icon" />}
        <div><h1>{title}</h1>{sub && <p className="sub">{sub}</p>}</div>
      </div>
      <div className="head-tools">
        {children}
        <a className="avatar" href="#/ajustes" aria-label={initial ? 'Ajustes de ' + state.prefs.name : 'Ajustes y nombre'}>{initial || <Icon name="user" size={22} />}</a>
      </div>
    </header>
  );
}
