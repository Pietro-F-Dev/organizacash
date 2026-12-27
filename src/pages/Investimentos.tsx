import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { Page, PageHead, Grid, Grid12, Col } from '@/components/layout/AppShell';
import {
  Button,
  Card,
  CardHead,
  CardTitle,
  CurrencyInput,
  Field,
  FieldRow,
  HiddenVal,
  Input,
  Modal,
  ModalActions,
  Num,
  Segmented,
  Select,
} from '@/components/ui';
import { CheckIcon, DownloadIcon, PlusIcon } from '@/components/icons';
import { AreaTrendChart, DonutChart, Sparkline } from '@/components/charts';
import { useApp } from '@/hooks/useApp';
import { useThemeContext } from '@/hooks/useThemeContext';
import { formatBRL, escapeHtml, toISODate } from '@/utils/format';
import { monthlyStats } from '@/utils/stats';

const AssetRow = styled.div`
  display: grid;
  grid-template-columns: 32px 1.2fr 1fr 1fr 1fr;
  gap: 14px;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: 640px) {
    grid-template-columns: 32px 1fr auto;

    & > :nth-child(3),
    & > :nth-child(4) {
      display: none;
    }
  }
`;

const AssetIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.surface2};
  display: grid;
  place-items: center;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 11px;
  color: ${({ theme }) => theme.colors.text2};
  font-weight: 600;
`;

const LabelUp = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.text3};
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 500;
`;

const typeColors: Record<string, string> = {
  'Renda Fixa': '#7C9CFF',
  'ETF': '#4ADE80',
  'FII': '#FBBF24',
  'Cripto': '#F472B6',
  'Ações': '#A78BFA',
};

const INVESTMENT_TYPES = ['Renda Fixa', 'ETF', 'FII', 'Cripto', 'Ações'] as const;
const DIVIDEND_TYPES: ReadonlyArray<typeof INVESTMENT_TYPES[number]> = ['FII', 'Ações', 'ETF'];

function AddAporteModal({ onClose }: { onClose: () => void }) {
  const { accounts, categories, addTransaction, addInvestment } = useApp();
  const [name, setName] = useState('');
  const [ticker, setTicker] = useState('');
  const [type, setType] = useState<typeof INVESTMENT_TYPES[number]>('Renda Fixa');
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState(0);
  const [ytd, setYtd] = useState(0);
  const [dividends, setDividends] = useState(0);
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [date, setDate] = useState(toISODate(new Date()));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = qty * price;
  const showDividends = (DIVIDEND_TYPES as ReadonlyArray<string>).includes(type);

  const invCategoryId =
    categories.find((c) => c.id === 'inv')?.id ??
    categories.find((c) => c.name.toLowerCase().includes('invest'))?.id ??
    categories.find((c) => c.type === 'out')?.id ??
    '';

  const handleSave = async () => {
    if (!name.trim()) { setError('Informe o nome do ativo.'); return; }
    if (price <= 0) { setError('Informe um preço maior que zero.'); return; }
    if (qty <= 0) { setError('Informe uma quantidade maior que zero.'); return; }
    setError(null);
    setSaving(true);
    try {
      const tx = await addTransaction({
        date,
        description: name.trim(),
        categoryId: invCategoryId,
        amount: -Math.abs(total),
        accountId,
      });
      await addInvestment({
        ticker: ticker.trim().toUpperCase() || name.trim().slice(0, 6).toUpperCase(),
        name: name.trim(),
        qty,
        price,
        alloc: 0,
        ytd,
        dividends: showDividends && dividends > 0 ? dividends : undefined,
        transactionId: tx.id,
        type,
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao registrar aporte.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Novo aporte" onClose={onClose}>
      <FieldRow>
        <Field style={{ flex: 2 }}>
          <label>Nome do ativo</label>
          <Input
            placeholder="Ex: Tesouro Selic 2029"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
        </Field>
        <Field>
          <label>Ticker</label>
          <Input
            placeholder="Ex: SELIC29"
            value={ticker}
            onChange={(e) => setTicker(e.target.value)}
          />
        </Field>
      </FieldRow>
      <Field>
        <label>Tipo</label>
        <Select value={type} onChange={(e) => setType(e.target.value as typeof INVESTMENT_TYPES[number])}>
          {INVESTMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </Select>
      </Field>
      <FieldRow>
        <Field>
          <label>Quantidade</label>
          <Input
            type="number"
            min="0"
            step="any"
            placeholder="1"
            value={qty === 0 ? '' : qty}
            onChange={(e) => setQty(parseFloat(e.target.value) || 0)}
          />
        </Field>
        <Field>
          <label>Preço unitário (R$)</label>
          <CurrencyInput value={price} onChange={setPrice} />
        </Field>
      </FieldRow>
      <div style={{ padding: '8px 12px', background: 'var(--surface2)', borderRadius: 8, fontSize: 12, marginBottom: 14, display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ opacity: 0.6 }}>Total do aporte</span>
        <Num style={{ fontWeight: 600 }}>
          {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </Num>
      </div>
      <FieldRow>
        <Field>
          <label>Retorno no ano (%)</label>
          <Input
            type="number"
            step="0.01"
            placeholder="0,00"
            value={ytd === 0 ? '' : ytd}
            onChange={(e) => setYtd(parseFloat(e.target.value) || 0)}
          />
        </Field>
        {showDividends && (
          <Field>
            <label>Dividendos recebidos (R$)</label>
            <CurrencyInput value={dividends} onChange={setDividends} />
          </Field>
        )}
      </FieldRow>
      <FieldRow>
        <Field>
          <label>Data</label>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
      </FieldRow>
      <Field>
        <label>Conta de origem</label>
        <Select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </Select>
      </Field>
      {error && <div style={{ fontSize: 12, color: '#FB7185', marginTop: 4 }}>{error}</div>}
      <ModalActions>
        <Button $variant="ghost" onClick={onClose} disabled={saving}>Cancelar</Button>
        <Button $variant="primary" onClick={handleSave} disabled={saving || total <= 0}>
          <CheckIcon size={14} /> {saving ? 'Registrando...' : 'Registrar'}
        </Button>
      </ModalActions>
    </Modal>
  );
}

const FilterChip = styled.button<{ $active?: boolean }>`
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid ${({ theme, $active }) => $active ? theme.accentLine : theme.colors.border};
  background: ${({ theme, $active }) => $active ? theme.accentLine + '22' : 'transparent'};
  color: ${({ theme, $active }) => $active ? theme.colors.text : theme.colors.text2};
  font-size: 12px;
  font-weight: ${({ $active }) => $active ? 600 : 400};
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;

  &:hover {
    border-color: ${({ theme }) => theme.accentLine};
    color: ${({ theme }) => theme.colors.text};
  }
`;

export function Investimentos() {
  const { investments, transactions } = useApp();
  const { hideBalances } = useThemeContext();
  const [range, setRange] = useState<'1m' | '3m' | '6m' | '1y' | 'all'>('1y');
  const [aporteOpen, setAporteOpen] = useState(false);
  const [filterType, setFilterType] = useState<string>('Todos');

  const total = investments.reduce((s, a) => s + a.qty * a.price, 0);
  const ytd = investments.reduce((s, a) => s + (a.qty * a.price * a.ytd) / 100, 0);
  const ytdPct = total > ytd ? (ytd / (total - ytd)) * 100 : 0;
  const totalDividends = investments.reduce((s, a) => s + (a.dividends ?? 0), 0);

  // CDI mensal de referência (SELIC ~10,5% a.a. em 2026 ≈ 0,84% a.m.)
  const CDI_MONTHLY = 0.84;
  const monthsIntoYear = new Date().getMonth() + 1;
  const monthlyReturn = monthsIntoYear > 0 ? ytdPct / monthsIntoYear : 0;
  const vsCdi = CDI_MONTHLY > 0 ? monthlyReturn / CDI_MONTHLY * 100 : 0;

  const availableTypes = useMemo(
    () => ['Todos', ...Array.from(new Set(investments.map((i) => i.type)))],
    [investments],
  );
  const filteredInvestments = filterType === 'Todos'
    ? investments
    : investments.filter((i) => i.type === filterType);

  const byType = investments.reduce<Record<string, number>>((acc, a) => {
    acc[a.type] = (acc[a.type] ?? 0) + a.qty * a.price;
    return acc;
  }, {});
  const segments = Object.entries(byType).map(([k, v]) => ({
    label: k,
    value: v,
    color: typeColors[k] ?? '#94A3B8',
  }));
  const segTotal = segments.reduce((a, b) => a + b.value, 0);

  const investSpark = useMemo(() => {
    const stats = monthlyStats(transactions, 8);
    return stats.reduce<number[]>((acc, s, i) => {
      const prev = acc[i - 1] ?? 0;
      acc.push(prev + s.income - s.expense);
      return acc;
    }, []);
  }, [transactions]);

  const { chartData, chartLabels } = useMemo(() => {
    const counts: Record<string, number> = { '1m': 3, '3m': 6, '6m': 9, '1y': 13, 'all': 24 };
    const stats = monthlyStats(transactions, counts[range] ?? 13);
    const cumulative = stats.reduce<number[]>((acc, s, i) => {
      const prev = acc[i - 1] ?? 0;
      acc.push(prev + s.income - s.expense);
      return acc;
    }, []);
    return {
      chartData: cumulative,
      chartLabels: stats.map((s) => s.label),
    };
  }, [range, transactions]);

  const handleExport = () => {
    const fmt = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const rows = investments.map((a) => {
      const pos = a.qty * a.price;
      const ytdColor = a.ytd >= 0 ? '#16a34a' : '#dc2626';
      return `<tr>
        <td>${escapeHtml(a.ticker)}</td>
        <td>${escapeHtml(a.name)}</td>
        <td>${escapeHtml(a.type)}</td>
        <td>${a.qty.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}</td>
        <td style="text-align:right">R$ ${fmt(a.price)}</td>
        <td style="text-align:right;font-weight:500">R$ ${fmt(pos)}</td>
        <td style="text-align:right;color:${ytdColor};font-weight:500">${a.ytd >= 0 ? '+' : ''}${a.ytd.toFixed(2)}%</td>
      </tr>`;
    }).join('');
    const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';">
      <title>Investimentos</title>
      <style>
        *{margin:0;padding:0;box-sizing:border-box}
        body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:12px;color:#111;padding:32px}
        h1{font-size:20px;font-weight:600;margin-bottom:4px}
        .sub{color:#666;margin-bottom:8px;font-size:12px}
        .summary{display:flex;gap:32px;margin-bottom:20px;padding:14px 16px;background:#f4f4f5;border-radius:8px}
        .s-label{font-size:11px;color:#666;margin-bottom:3px}
        .s-value{font-size:15px;font-weight:600}
        table{width:100%;border-collapse:collapse}
        th{background:#f4f4f5;font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.05em;padding:8px 12px;text-align:left;border-bottom:2px solid #e4e4e7}
        td{padding:8px 12px;border-bottom:1px solid #f4f4f5}
        tr:last-child td{border-bottom:none}
        @media print{body{padding:16px}}
      </style></head><body>
      <h1>Carteira de Investimentos</h1>
      <div class="sub">Gerado em ${new Date().toLocaleDateString('pt-BR')}</div>
      <div class="summary">
        <div><div class="s-label">Patrimônio</div><div class="s-value">R$ ${fmt(total)}</div></div>
        <div><div class="s-label">Rentabilidade no Ano</div><div class="s-value" style="color:${ytdPct >= 0 ? '#16a34a' : '#dc2626'}">${ytdPct >= 0 ? '+' : ''}${ytdPct.toFixed(2)}%</div></div>
        <div><div class="s-label">vs CDI</div><div class="s-value">${vsCdi.toFixed(0)}%</div></div>
        <div><div class="s-label">Ativos</div><div class="s-value">${investments.length}</div></div>
      </div>
      <table><thead><tr>
        <th>Ticker</th><th>Nome</th><th>Tipo</th><th>Qtd.</th>
        <th style="text-align:right">Preço</th>
        <th style="text-align:right">Posição</th>
        <th style="text-align:right">Ret. Ano</th>
      </tr></thead><tbody>${rows}</tbody></table>
      </body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    // 'noopener' would make window.open return null, so print() would never run.
    const win = window.open(blobUrl, '_blank');
    if (win) {
      win.addEventListener('load', () => { win.print(); });
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
    } else {
      URL.revokeObjectURL(blobUrl);
    }
  };

  return (
    <Page>
      <PageHead>
        <div>
          <h1>Investimentos</h1>
          <div className="sub">Carteira consolidada · atualizada agora</div>
        </div>
        <div className="right">
          <Button $variant="ghost" onClick={handleExport}><DownloadIcon size={14} /> Exportar</Button>
          <Button $variant="primary" onClick={() => setAporteOpen(true)}>
            <PlusIcon size={14} /> Novo aporte
          </Button>
        </div>
      </PageHead>

      <Grid $cols={4}>
        <Card>
          <CardTitle>Patrimônio investido</CardTitle>
          <Num style={{ display: 'block', fontSize: 36, marginTop: 12, fontWeight: 500, letterSpacing: '-0.04em' }}>
            {hideBalances ? <HiddenVal>R$ 000.000</HiddenVal> : formatBRL(total)}
          </Num>
          <div style={{ marginTop: 14 }}>
            <Sparkline data={investSpark} width={240} height={36} />
          </div>
        </Card>
        <Card>
          <CardTitle>Rentabilidade no Ano</CardTitle>
          <Num style={{ display: 'block', fontSize: 36, marginTop: 12, fontWeight: 500, color: ytdPct >= 0 ? '#4ADE80' : '#FB7185', letterSpacing: '-0.04em' }}>
            {ytdPct >= 0 ? '+ ' : ''}{ytdPct.toFixed(1)}%
          </Num>
          <div style={{ marginTop: 14, fontSize: 12, opacity: 0.6 }}>
            {hideBalances ? <HiddenVal>R$ 0.000</HiddenVal> : (ytd >= 0 ? '+ ' : '') + formatBRL(ytd)} em {new Date().getFullYear()}
          </div>
        </Card>
        <Card>
          <CardTitle>Dividendos · 12m</CardTitle>
          {totalDividends > 0 ? (
            <>
              <Num style={{ display: 'block', fontSize: 36, marginTop: 12, fontWeight: 500, letterSpacing: '-0.04em', color: '#4ADE80' }}>
                {hideBalances ? <HiddenVal>R$ 0.000</HiddenVal> : formatBRL(totalDividends)}
              </Num>
              <div style={{ marginTop: 14, fontSize: 12, opacity: 0.6 }}>
                recebidos nos últimos 12 meses
              </div>
            </>
          ) : (
            <>
              <Num style={{ display: 'block', fontSize: 36, marginTop: 12, fontWeight: 500, letterSpacing: '-0.04em', opacity: 0.35 }}>
                —
              </Num>
              <div style={{ marginTop: 14, fontSize: 12, opacity: 0.6 }}>
                informe ao cadastrar o ativo
              </div>
            </>
          )}
        </Card>
        <Card>
          <CardTitle>% do CDI · Ano</CardTitle>
          <Num style={{ display: 'block', fontSize: 36, marginTop: 12, fontWeight: 500, letterSpacing: '-0.04em', color: investments.length === 0 ? undefined : vsCdi >= 100 ? '#4ADE80' : '#FBBF24' }}>
            {investments.length === 0
              ? <span style={{ opacity: 0.35 }}>—</span>
              : <>{vsCdi.toFixed(0)}<span style={{ fontSize: 18, opacity: 0.6, marginLeft: 4 }}>%</span></>}
          </Num>
          <div style={{ marginTop: 14, fontSize: 12, opacity: 0.6 }}>
            {investments.length === 0
              ? 'adicione ativos para calcular'
              : `CDI ref. ${CDI_MONTHLY.toFixed(2).replace('.', ',')}% a.m.`}
          </div>
        </Card>
      </Grid>

      <Grid12>
        <Col $span={8}>
          <Card>
            <CardHead>
              <CardTitle>Evolução do patrimônio</CardTitle>
              <Segmented
                value={range}
                options={[
                  { value: '1m', label: '1M' },
                  { value: '3m', label: '3M' },
                  { value: '6m', label: '6M' },
                  { value: '1y', label: '1A' },
                  { value: 'all', label: 'Tudo' },
                ]}
                onChange={setRange}
              />
            </CardHead>
            <AreaTrendChart
              data={chartData}
              labels={chartLabels}
              height={260}
            />
          </Card>
        </Col>
        <Col $span={4}>
          <Card>
            <CardHead>
              <CardTitle>Alocação</CardTitle>
            </CardHead>
            {segments.length > 0 ? (
              <>
                <div style={{ display: 'grid', placeItems: 'center', padding: '8px 0 18px' }}>
                  <DonutChart segments={segments} size={180} thickness={22} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {segments.map((s) => (
                    <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
                        <span style={{ opacity: 0.85 }}>{s.label}</span>
                      </div>
                      <Num>{((s.value / segTotal) * 100).toFixed(1)}%</Num>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 24px', gap: 8, opacity: 0.45, fontSize: 13 }}>
                <span style={{ fontSize: 24 }}>📊</span>
                <span>Sem alocação para exibir.</span>
              </div>
            )}
          </Card>
        </Col>
      </Grid12>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 28px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <CardTitle>Ativos · {filteredInvestments.length}{filterType !== 'Todos' ? ` de ${investments.length}` : ''}</CardTitle>
          {investments.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {availableTypes.map((t) => (
                <FilterChip key={t} $active={filterType === t} onClick={() => setFilterType(t)}>
                  {t}
                </FilterChip>
              ))}
            </div>
          )}
        </div>
        <div style={{ padding: '4px 28px 12px' }}>
          {investments.length === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 24px', gap: 8, opacity: 0.45, fontSize: 13 }}>
              <span style={{ fontSize: 28 }}>📊</span>
              <span>Nenhum ativo cadastrado. Registre um novo aporte para começar.</span>
            </div>
          )}
          {filteredInvestments.length === 0 && investments.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', padding: '32px 0', gap: 8, opacity: 0.45, fontSize: 13 }}>
              Nenhum ativo do tipo "{filterType}".
            </div>
          )}
          {filteredInvestments.map((a) => {
            const value = a.qty * a.price;
            return (
              <AssetRow key={a.id ?? a.ticker}>
                <AssetIcon>{a.ticker.slice(0, 3)}</AssetIcon>
                <div>
                  <div style={{ fontWeight: 500 }}>{a.name}</div>
                  <div style={{ fontSize: 12, opacity: 0.6, marginTop: 2 }}>
                    {a.ticker} · {a.type}
                  </div>
                </div>
                <div>
                  <LabelUp>Quantidade</LabelUp>
                  <Num style={{ display: 'block', marginTop: 4 }}>
                    {a.qty.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}
                  </Num>
                </div>
                <div>
                  <LabelUp>Posição</LabelUp>
                  <Num style={{ display: 'block', marginTop: 4, fontWeight: 500 }}>
                    {hideBalances ? <HiddenVal>R$ 0.000</HiddenVal> : formatBRL(value)}
                  </Num>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <LabelUp>Ret. Ano</LabelUp>
                  <Num
                    style={{
                      display: 'block',
                      marginTop: 4,
                      color: a.ytd >= 0 ? '#4ADE80' : '#FB7185',
                      fontWeight: 500,
                    }}
                  >
                    {a.ytd >= 0 ? '+' : ''}
                    {a.ytd.toFixed(2)}%
                  </Num>
                </div>
              </AssetRow>
            );
          })}
        </div>
      </Card>

      {aporteOpen && <AddAporteModal onClose={() => setAporteOpen(false)} />}
    </Page>
  );
}
