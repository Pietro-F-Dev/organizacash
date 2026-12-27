import styled from 'styled-components';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useThemeContext } from '@/hooks/useThemeContext';
import { useAuth } from '@/hooks/useAuth';
import { useApp } from '@/hooks/useApp';
import { useNotifications } from '@/hooks/useNotifications';
import {
  BellIcon,
  EyeIcon,
  EyeOffIcon,
  MoonIcon,
  SunIcon,
  LogOutIcon,
  CloseIcon,
} from '@/components/icons';
import { SearchInput } from '@/components/ui';
import { formatBRL, formatDateShort } from '@/utils/format';
import { NAV } from './navItems';

const Wrap = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 36px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  position: sticky;
  top: 0;
  background: ${({ theme }) =>
    `color-mix(in oklab, ${theme.colors.bg} 88%, transparent)`};
  backdrop-filter: blur(10px);
  z-index: 20;

  @media (max-width: 1024px) {
    padding: 14px 24px;
  }

  @media (max-width: 640px) {
    padding: 10px 14px;
  }
`;

const Crumbs = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  color: ${({ theme }) => theme.colors.text3};
  font-size: 13px;

  .sep { opacity: 0.5; }
  .cur {
    color: ${({ theme }) => theme.colors.text};
    font-weight: 500;
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ThemeToggle = styled.button`
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.text2};
  display: grid;
  place-items: center;
  transition: all 0.15s;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
    border-color: ${({ theme }) => theme.colors.borderStrong};
  }
`;

const HideMobile = styled.div`
  @media (max-width: 640px) {
    display: none;
  }
`;

/* ── Search ── */

const SearchWrap = styled.div`
  position: relative;
`;

const Dropdown = styled.div`
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  width: 320px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
  z-index: 100;
  overflow: hidden;
`;

const GroupLabel = styled.div`
  padding: 10px 14px 4px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.colors.text3};
`;

const ResultItem = styled.button`
  display: flex;
  width: 100%;
  padding: 9px 14px;
  gap: 10px;
  align-items: center;
  font-size: 13px;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.text};
  transition: background 0.1s;

  &:hover {
    background: ${({ theme }) => theme.colors.surface2};
  }
`;

const EmptySearch = styled.div`
  padding: 16px 14px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text3};
`;

/* ── Notifications ── */

const BellWrap = styled.div`
  position: relative;
`;

const Badge = styled.span`
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: #FB7185;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  line-height: 1;
`;

const NotifPanel = styled.div`
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  width: 340px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 14px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  z-index: 100;
  overflow: hidden;
`;

const NotifHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px 10px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const NotifTitle = styled.div`
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const NotifList = styled.div`
  max-height: 360px;
  overflow-y: auto;
`;

const NotifItem = styled.div`
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  cursor: pointer;
  transition: background 0.1s;

  &:last-child { border-bottom: none; }
  &:hover { background: ${({ theme }) => theme.colors.surface2}; }
`;

const NotifDot = styled.div<{ $color: string }>`
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 10px;
  background: ${({ $color }) => $color + '22'};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
`;

const NotifEmpty = styled.div`
  padding: 32px 16px;
  text-align: center;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text3};
`;

const NotifFooter = styled.div`
  padding: 10px 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const TextBtn = styled.button`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.text3};
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: color 0.15s;

  &:hover { color: ${({ theme }) => theme.colors.text}; }
`;

const DismissBtn = styled.button`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  background: none;
  border: none;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.text3};
  display: grid;
  place-items: center;
  flex-shrink: 0;
  transition: color 0.1s, background 0.1s;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
    background: ${({ theme }) => theme.colors.surface2};
  }
`;

/* ── Avatar ── */

const Avatar = styled.button`
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.surface2};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  overflow: hidden;
  transition: border-color 0.15s;
  cursor: pointer;

  &:hover { border-color: ${({ theme }) => theme.colors.borderStrong}; }
  img { width: 100%; height: 100%; object-fit: cover; }
`;

export function Topbar() {
  const { mode, toggleMode, hideBalances, setHideBalances, notificationsEnabled, setNotificationsEnabled } = useThemeContext();
  const { user, signOut } = useAuth();
  const { transactions, goals, investments } = useApp();
  const { notifications, count, dismiss, dismissAll } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const cur = NAV.find((n) =>
    n.to === '/' ? location.pathname === '/' : location.pathname.startsWith(n.to),
  );

  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    }
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return {
      tx: transactions.filter((t) => t.description.toLowerCase().includes(q)).slice(0, 4),
      goals: goals.filter((g) => g.name.toLowerCase().includes(q)).slice(0, 3),
      inv: investments.filter((i) => i.name.toLowerCase().includes(q) || i.ticker.toLowerCase().includes(q)).slice(0, 3),
    };
  }, [query, transactions, goals, investments]);

  const hasResults = results && (results.tx.length + results.goals.length + results.inv.length) > 0;

  function go(path: string) {
    navigate(path);
    setSearchOpen(false);
    setNotifOpen(false);
    setQuery('');
  }

  return (
    <Wrap>
      <Crumbs>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28" width="28" height="28" style={{ borderRadius: 7, flexShrink: 0 }}>
          <rect width="28" height="28" rx="7" fill="#0a0a0b"/>
          <circle cx="19.5" cy="9.5" r="6" fill="#7C9CFF" opacity="0.12"/>
          <polyline points="4.5,20 8,14.5 11,16.5 15.5,10 21,12.5"
            fill="none" stroke="#7C9CFF" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="21" cy="12.5" r="1.9" fill="#7C9CFF"/>
          <circle cx="21" cy="12.5" r="3.2" fill="#7C9CFF" opacity="0.25"/>
        </svg>
        <span>OrganizaCash</span>
        <span className="sep">/</span>
        <span className="cur">{cur ? cur.label : 'Configurações'}</span>
      </Crumbs>
      <Actions>
        {/* Search */}
        <HideMobile>
        <SearchWrap ref={searchRef}>
          <SearchInput
            placeholder="Buscar transações, metas..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSearchOpen(true); }}
            onFocus={() => { if (query) setSearchOpen(true); }}
          />
          {searchOpen && query && (
            <Dropdown>
              {!hasResults && <EmptySearch>Nenhum resultado para "{query}"</EmptySearch>}
              {results?.tx.length ? (
                <>
                  <GroupLabel>Transações</GroupLabel>
                  {results.tx.map((t) => (
                    <ResultItem key={t.id} onClick={() => go('/transacoes')}>
                      <span style={{ fontSize: 16 }}>{t.amount < 0 ? '↓' : '↑'}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description}</div>
                        <div style={{ fontSize: 11, opacity: 0.5, marginTop: 1 }}>{formatDateShort(t.date)} · {hideBalances ? 'R$ ••••' : formatBRL(t.amount)}</div>
                      </div>
                    </ResultItem>
                  ))}
                </>
              ) : null}
              {results?.goals.length ? (
                <>
                  <GroupLabel>Metas</GroupLabel>
                  {results.goals.map((g) => (
                    <ResultItem key={g.id} onClick={() => go('/metas')}>
                      <span style={{ fontSize: 16 }}>{g.icon}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 500 }}>{g.name}</div>
                        <div style={{ fontSize: 11, opacity: 0.5, marginTop: 1 }}>Meta: {hideBalances ? 'R$ ••••' : formatBRL(g.target)}</div>
                      </div>
                    </ResultItem>
                  ))}
                </>
              ) : null}
              {results?.inv.length ? (
                <>
                  <GroupLabel>Investimentos</GroupLabel>
                  {results.inv.map((inv, i) => (
                    <ResultItem key={`${inv.ticker}-${i}`} onClick={() => go('/investimentos')}>
                      <span style={{ fontFamily: 'monospace', fontSize: 11, fontWeight: 700, opacity: 0.7, minWidth: 40 }}>{inv.ticker.slice(0, 4)}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{inv.name}</div>
                        <div style={{ fontSize: 11, opacity: 0.5, marginTop: 1 }}>{inv.type} · {hideBalances ? 'R$ ••••' : formatBRL(inv.qty * inv.price)}</div>
                      </div>
                    </ResultItem>
                  ))}
                </>
              ) : null}
            </Dropdown>
          )}
        </SearchWrap>
        </HideMobile>

        {/* Visibility toggle */}
        <HideMobile>
        <ThemeToggle onClick={() => setHideBalances(!hideBalances)} title={hideBalances ? 'Mostrar saldos' : 'Esconder saldos'}>
          {hideBalances ? <EyeOffIcon size={15} /> : <EyeIcon size={15} />}
        </ThemeToggle>
        </HideMobile>

        {/* Theme toggle */}
        <ThemeToggle onClick={toggleMode} title="Alternar tema">
          {mode === 'dark' ? <SunIcon size={15} /> : <MoonIcon size={15} />}
        </ThemeToggle>

        {/* Notifications */}
        <BellWrap ref={notifRef}>
          <ThemeToggle
            title="Notificações"
            onClick={() => setNotifOpen((v) => !v)}
            style={notifOpen ? { borderColor: 'var(--accent-line)', color: 'var(--accent)' } : undefined}
          >
            <BellIcon size={15} />
          </ThemeToggle>
          {count > 0 && <Badge>{count > 9 ? '9+' : count}</Badge>}

          {notifOpen && (
            <NotifPanel>
              <NotifHeader>
                <NotifTitle>Notificações {count > 0 && <span style={{ color: '#FB7185', fontSize: 12 }}>· {count} nova{count > 1 ? 's' : ''}</span>}</NotifTitle>
                {count > 0 && <TextBtn onClick={dismissAll}>Marcar todas como lidas</TextBtn>}
              </NotifHeader>

              <NotifList>
                {!notificationsEnabled ? (
                  <NotifEmpty>Notificações desabilitadas.<br />Ative nas configurações.</NotifEmpty>
                ) : count === 0 ? (
                  <NotifEmpty>Tudo em ordem! 🎉<br />Nenhum alerta no momento.</NotifEmpty>
                ) : (
                  notifications.map((n) => (
                    <NotifItem key={n.id} onClick={() => { go(n.route); dismiss(n.id); }}>
                      <NotifDot $color={n.color}>{n.icon}</NotifDot>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: n.color }}>{n.title}</div>
                        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{n.body}</div>
                      </div>
                      <DismissBtn
                        onClick={(e) => { e.stopPropagation(); dismiss(n.id); }}
                        title="Dispensar"
                      >
                        <CloseIcon size={10} />
                      </DismissBtn>
                    </NotifItem>
                  ))
                )}
              </NotifList>

              <NotifFooter>
                <TextBtn onClick={() => go('/settings')}>Configurações de notificações</TextBtn>
                <TextBtn onClick={() => { setNotificationsEnabled(!notificationsEnabled); }}>
                  {notificationsEnabled ? 'Desativar' : 'Ativar'}
                </TextBtn>
              </NotifFooter>
            </NotifPanel>
          )}
        </BellWrap>

        {/* Sign out */}
        <HideMobile>
        <ThemeToggle onClick={() => void signOut()} title="Sair">
          <LogOutIcon size={15} />
        </ThemeToggle>
        </HideMobile>

        {/* Avatar → settings */}
        <Avatar title="Ir para configurações" onClick={() => navigate('/settings')}>
          {user?.photoURL ? (
            <img src={user.photoURL} alt="" />
          ) : (
            (user?.displayName ?? 'U').slice(0, 1).toUpperCase()
          )}
        </Avatar>
      </Actions>
    </Wrap>
  );
}
