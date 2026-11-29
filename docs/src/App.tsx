import { useEffect, useMemo, useState } from 'react';
import { Button, Chip, Icon, Input, Navbar, Sidebar, ThemeProvider, ToastProvider, type BuiltInThemeName, type SidebarItem } from '@kuntiwar/tonalkit';
import { groups, pages } from './content';
import { ComponentPage } from './pages/ComponentPage';
import { GettingStarted } from './pages/GettingStarted';
import { Home } from './pages/Home';
import { Theming } from './pages/Theming';
import { href, useRoute } from './router';
import { Contributing } from './pages/Contributing';

const REPO = 'https://github.com/kunalt96/tonalkit-ui';

function initialTheme(): BuiltInThemeName {
  try {
    const saved = localStorage.getItem('tk-docs-theme');
    if (saved === 'blue' || saved === 'pink' || saved === 'dark') return saved;
  } catch { /* ignore */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'blue';
}

export function App() {
  const [theme, setTheme] = useState<BuiltInThemeName>(initialTheme);
  const [menu, setMenu] = useState(false);
  const [filter, setFilter] = useState('');
  const route = useRoute();
  useEffect(() => { try { localStorage.setItem('tk-docs-theme', theme); } catch { /* ignore */ } }, [theme]);
  useEffect(() => setMenu(false), [route]);

  const items = useMemo<SidebarItem[]>(() => {
    const q = filter.trim().toLowerCase();
    const list: SidebarItem[] = [];
    if (!q) {
      list.push(
        { id: '/', label: 'Introduction', icon: <Icon name="home" />, href: href('/') },
        { id: '/installation', label: 'Installation', icon: <Icon name="download" />, href: href('/installation') },
        { id: '/theming', label: 'Theming', icon: <Icon name="settings" />, href: href('/theming') },
      );
    }
    for (const g of groups) {
      const inGroup = pages.filter((p) => p.group === g && (!q || p.title.toLowerCase().includes(q)));
      if (!inGroup.length) continue;
      list.push({ id: `h-${g}`, heading: true, label: g });
      for (const p of inGroup) list.push({ id: `/components/${p.slug}`, label: p.title, href: href(`/components/${p.slug}`) });
    }
    return list;
  }, [filter]);

  let page;
  if (route.startsWith('/components/')) page = <ComponentPage slug={route.replace('/components/', '')} />;
  else if (route === '/installation') page = <div className="docs-main-inner"><GettingStarted /></div>;
  else if (route === '/theming') page = <Theming />;
  else if (route === '/contributing') page = <Contributing />;
  else page = <Home />;

  const search = (
    <div className="docs-sidesearch">
      <Input size="sm" label="Search" value={filter} onChange={(e) => setFilter(e.target.value)} clearable onClear={() => setFilter('')} startAdornment={<Icon name="search" size={20} />} fullWidth />
    </div>
  );

  return (
    <ThemeProvider target="root" theme={theme} className="docs-app">
      <ToastProvider>
        <Navbar
          position="sticky"
          bordered
          onMenuClick={() => setMenu(true)}
          brand={<><span style={{ display: 'inline-flex', width: 32, height: 32, borderRadius: 10, background: 'var(--tk-color-primary)', color: 'var(--tk-color-on-primary)', alignItems: 'center', justifyContent: 'center', font: 'var(--tk-type-title-medium)' }}>T</span>TonalKit</>}
          links={[
            { label: 'Docs', href: href('/installation'), active: route === '/installation' },
            { label: 'Components', href: href('/components/button'), active: route.startsWith('/components') },
            { label: 'Theming', href: href('/theming'), active: route === '/theming' },
            { label: 'Contributing', href: href('/contributing'), active: route === '/contributing' }
          ]}
          actions={
            <>
              <span className="docs-themechips" role="group" aria-label="Documentation theme">
                {(['blue', 'pink', 'dark'] as const).map((n) => (
                  <Chip key={n} variant="filter" size="sm" selected={theme === n} onClick={() => setTheme(n)}>{n}</Chip>
                ))}
              </span>
              <Button as="a" href={REPO} target="_blank" rel="noreferrer" variant="text" size="sm">GitHub</Button>
            </>
          }
        />
        <div className="docs-shell">
          <div className="docs-side">
            <Sidebar dense items={items} activeId={route} header={search} width={280} />
          </div>
          <Sidebar dense variant="temporary" open={menu} onClose={() => setMenu(false)} items={items} activeId={route} header={search} />
          <main className="docs-main">{page}</main>
        </div>
        <footer className="docs-footer">TonalKit v1.0.2 · MIT License · Built with Material Design 3 principles</footer>
      </ToastProvider>
    </ThemeProvider>
  );
}
