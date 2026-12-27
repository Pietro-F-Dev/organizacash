import { useRef, useState } from 'react';
import styled from 'styled-components';
import { Page, PageHead, Grid } from '@/components/layout/AppShell';
import { Button, Card, CardTitle, Input, Num, Segmented, Select } from '@/components/ui';
import { PlusIcon, TrashIcon } from '@/components/icons';
import { useThemeContext } from '@/hooks/useThemeContext';
import { useAuth } from '@/hooks/useAuth';
import { useApp } from '@/hooks/useApp';
import type { TransactionType } from '@/types';

const CATEGORY_COLORS = [
  '#7C9CFF', '#4ADE80', '#FB7185', '#FBBF24', '#A78BFA',
  '#F472B6', '#22D3EE', '#94A3B8', '#64D2A8', '#60A5FA',
];

const ColorDot = styled.button<{ $color: string; $active: boolean }>`
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
  border: 2px solid ${({ $active, $color }) => $active ? '#fff' : $color};
  outline: ${({ $active, $color }) => $active ? `2px solid ${$color}` : 'none'};
  cursor: pointer;
  padding: 0;
  transition: transform 0.1s;
  &:hover { transform: scale(1.15); }
`;

const ACCENT_OPTIONS = [
  { value: '#7C9CFF', label: 'Periwinkle' },
  { value: '#4ADE80', label: 'Mint' },
  { value: '#FBBF24', label: 'Amber' },
  { value: '#F472B6', label: 'Rose' },
  { value: '#A78BFA', label: 'Lavender' },
];

const BANK_SUGGESTIONS = [
  'Itaú', 'Nubank', 'Bradesco', 'Santander', 'Caixa', 'Banco do Brasil',
  'Inter', 'C6 Bank', 'XP', 'BTG', 'Sicoob',
];

const AccountRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  &:last-of-type {
    border-bottom: none;
  }
`;

const BankChip = styled.button`
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  background: ${({ theme }) => theme.colors.surface2};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text2};
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    background: ${({ theme }) => theme.accentSoft};
    border-color: ${({ theme }) => theme.accentLine};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const AddRow = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 14px;
`;

const AvatarWrap = styled.div`
  position: relative;
  width: 56px;
  height: 56px;
  flex-shrink: 0;
  cursor: pointer;

  &:hover .overlay {
    opacity: 1;
  }
`;

const AvatarImg = styled.img`
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
`;

const AvatarInitial = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--accent-soft, rgba(124,156,255,0.12));
  display: grid;
  place-items: center;
  font-size: 22px;
  font-weight: 600;
  color: var(--accent, #7C9CFF);
`;

const AvatarOverlay = styled.div`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(0,0,0,0.5);
  display: grid;
  place-items: center;
  opacity: 0;
  transition: opacity 0.15s;
  font-size: 10px;
  font-weight: 600;
  color: #fff;
  letter-spacing: 0.03em;
`;

export function Settings() {
  const { mode, setMode, density, setDensity, accent, setAccent, notificationsEnabled, setNotificationsEnabled } = useThemeContext();
  const { user, updatePhoto, signOut } = useAuth();
  const { accounts, addAccount, removeAccount, categories, addCategory, removeCategory } = useApp();
  const [newAccountName, setNewAccountName] = useState('');
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState(CATEGORY_COLORS[0]);
  const [newCatType, setNewCatType] = useState<TransactionType>('out');

  const handlePhotoClick = () => fileInputRef.current?.click();

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoLoading(true);
    setPhotoError(null);
    try {
      await updatePhoto(file);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Erro ao enviar foto.');
    } finally {
      setPhotoLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAdd = () => {
    const name = newAccountName.trim();
    if (!name) return;
    addAccount({ name });
    setNewAccountName('');
  };

  const handleSuggestion = (name: string) => {
    addAccount({ name });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAdd();
  };

  return (
    <Page>
      <PageHead>
        <div>
          <h1>Configurações</h1>
          <div className="sub">Personalize a aparência e gerencie sua conta.</div>
        </div>
      </PageHead>

      <Grid $cols={2}>
        <Card>
          <CardTitle>Perfil</CardTitle>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 18 }}>
            <AvatarWrap onClick={handlePhotoClick} title="Alterar foto">
              {user?.photoURL
                ? <AvatarImg src={user.photoURL} alt="avatar" referrerPolicy="no-referrer" />
                : <AvatarInitial>{(user?.displayName ?? 'U').slice(0, 1).toUpperCase()}</AvatarInitial>
              }
              <AvatarOverlay className="overlay">
                {photoLoading ? '...' : 'ALTERAR'}
              </AvatarOverlay>
            </AvatarWrap>
            <div>
              <div style={{ fontWeight: 500 }}>{user?.displayName ?? 'Usuário'}</div>
              <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>{user?.email ?? '—'}</div>
              <button
                onClick={handlePhotoClick}
                disabled={photoLoading}
                style={{ marginTop: 8, fontSize: 11, opacity: 0.6, background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0 }}
              >
                {photoLoading ? 'Enviando...' : 'Alterar foto de perfil'}
              </button>
              {photoError && (
                <div style={{ marginTop: 6, fontSize: 11, color: '#FB7185', maxWidth: 220 }}>{photoError}</div>
              )}
            </div>
          </div>
          <Button $variant="ghost" style={{ marginTop: 18 }} onClick={() => void signOut()}>Sair da conta</Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handlePhotoChange}
          />
        </Card>

        <Card>
          <CardTitle>Aparência</CardTitle>
          <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>Tema</div>
              <Segmented
                value={mode}
                options={[
                  { value: 'dark', label: 'Escuro' },
                  { value: 'light', label: 'Claro' },
                ]}
                onChange={setMode}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>Densidade</div>
              <Segmented
                value={density}
                options={[
                  { value: 'compact', label: 'Compacto' },
                  { value: 'comfortable', label: 'Padrão' },
                  { value: 'spacious', label: 'Amplo' },
                ]}
                onChange={setDensity}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>Cor de destaque</div>
              <div style={{ display: 'flex', gap: 8 }}>
                {ACCENT_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    onClick={() => setAccent(o.value)}
                    title={o.label}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      background: o.value,
                      border: accent === o.value ? '2px solid currentColor' : '2px solid transparent',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </Card>
      </Grid>

      <Card>
        <CardTitle>Notificações</CardTitle>
        <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4, marginBottom: 20 }}>
          Alertas automáticos com base nos seus orçamentos e metas.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>Ativar notificações</div>
            <div style={{ fontSize: 12, opacity: 0.6, marginTop: 3 }}>
              Orçamentos próximos do limite, metas concluídas e alertas financeiros.
            </div>
          </div>
          <button
            onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            style={{
              width: 44,
              height: 24,
              borderRadius: 999,
              border: 'none',
              background: notificationsEnabled ? 'var(--accent)' : 'var(--border)',
              position: 'relative',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'background 0.2s',
            }}
          >
            <span style={{
              position: 'absolute',
              top: 3,
              left: notificationsEnabled ? 23 : 3,
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: '#fff',
              transition: 'left 0.2s',
              boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            }} />
          </button>
        </div>
      </Card>

      <Card>
        <CardTitle>Contas bancárias</CardTitle>
        <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4, marginBottom: 18 }}>
          As contas aparecem na criação de transações e aportes.
        </div>

        {accounts.length > 0 ? (
          <div style={{ marginBottom: 16 }}>
            {accounts.map((acc) => (
              <AccountRow key={acc.id}>
                <Num style={{ fontWeight: 500, fontSize: 14 }}>{acc.name}</Num>
                <Button
                  $variant="ghost"
                  $iconOnly
                  style={{ color: '#FB7185' }}
                  onClick={() => removeAccount(acc.id)}
                >
                  <TrashIcon size={14} />
                </Button>
              </AccountRow>
            ))}
          </div>
        ) : (
          <div style={{ opacity: 0.5, fontSize: 13, marginBottom: 16 }}>
            Nenhuma conta cadastrada.
          </div>
        )}

        <div style={{ marginBottom: 10, fontSize: 12, opacity: 0.6 }}>Sugestões</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
          {BANK_SUGGESTIONS.filter(
            (name) => !accounts.some((a) => a.name.toLowerCase() === name.toLowerCase()),
          ).map((name) => (
            <BankChip key={name} onClick={() => handleSuggestion(name)}>
              + {name}
            </BankChip>
          ))}
        </div>

        <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 8 }}>Nome personalizado</div>
        <AddRow>
          <Input
            placeholder="Ex: Cartão Nubank Pessoa Física"
            value={newAccountName}
            onChange={(e) => setNewAccountName(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{ flex: 1 }}
          />
          <Button $variant="primary" onClick={handleAdd} disabled={!newAccountName.trim()}>
            <PlusIcon size={14} /> Adicionar
          </Button>
        </AddRow>
      </Card>

      <Card>
        <CardTitle>Categorias</CardTitle>
        <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4, marginBottom: 18 }}>
          As categorias aparecem ao registrar transações e orçamentos.
        </div>

        {categories.length > 0 ? (
          <div style={{ marginBottom: 16 }}>
            {categories.map((cat) => (
              <AccountRow key={cat.id}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: cat.color, display: 'inline-block' }} />
                  <Num style={{ fontWeight: 500, fontSize: 14 }}>{cat.name}</Num>
                  <span style={{ fontSize: 11, opacity: 0.5 }}>{cat.type === 'in' ? 'receita' : 'despesa'}</span>
                </div>
                <Button
                  $variant="ghost"
                  $iconOnly
                  style={{ color: '#FB7185' }}
                  onClick={() => removeCategory(cat.id)}
                >
                  <TrashIcon size={14} />
                </Button>
              </AccountRow>
            ))}
          </div>
        ) : (
          <div style={{ opacity: 0.5, fontSize: 13, marginBottom: 16 }}>Nenhuma categoria cadastrada.</div>
        )}

        <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 8 }}>Nova categoria</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <Input
            placeholder="Nome da categoria"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newCatName.trim()) {
                addCategory({ name: newCatName.trim(), color: newCatColor, type: newCatType });
                setNewCatName('');
              }
            }}
            style={{ flex: 1, minWidth: 160 }}
          />
          <Select
            value={newCatType}
            onChange={(e) => setNewCatType(e.target.value as TransactionType)}
            style={{ width: 110 }}
          >
            <option value="out">Despesa</option>
            <option value="in">Receita</option>
          </Select>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {CATEGORY_COLORS.map((c) => (
              <ColorDot
                key={c}
                $color={c}
                $active={newCatColor === c}
                onClick={() => setNewCatColor(c)}
              />
            ))}
          </div>
          <Button
            $variant="primary"
            onClick={() => {
              if (!newCatName.trim()) return;
              addCategory({ name: newCatName.trim(), color: newCatColor, type: newCatType });
              setNewCatName('');
            }}
            disabled={!newCatName.trim()}
          >
            <PlusIcon size={14} /> Criar
          </Button>
        </div>
      </Card>
    </Page>
  );
}
