import { useMemo, useState } from 'react';
import { Page, PageHead, Grid, Grid12, Col } from '@/components/layout/AppShell';
import {
  Card,
  CardHead,
  CardTitle,
  Chip,
  HiddenVal,
  Num,
  Segmented,
  Table,
  TableScroll,
  Button,
} from '@/components/ui';
import { DownloadIcon } from '@/components/icons';
import { AreaTrendChart, DonutChart, IncomeExpenseBars, Sparkline } from '@/components/charts';
import { useApp } from '@/hooks/useApp';
import { useThemeContext } from '@/hooks/useThemeContext';
import { formatBRL, formatBRLShort } from '@/utils/format';
import { monthlyStats } from '@/utils/stats';

type Period = 'monthly' | 'quarterly' | 'yearly';
type NwView = 'quarterly' | 'monthly';

const PERIOD_SLICES: Record<Period, number> = {
  monthly: 1,
  quarterly: 3,
  yearly: 12,
};

export function Relatorios() {
  const { transactions, categories, accounts, investments } = useApp();
  const { hideBalances } = useThemeContext();
  const [period, setPeriod] = useState<Period>('monthly');
  const [nwView, setNwView] = useState<NwView>('quarterly');

  const stats12m = useMemo(() => monthlyStats(transactions, 12), [transactions]);

  const periodStats = useMemo(() => {
    const slice = PERIOD_SLICES[period];
    return stats12m.slice(-slice);
  }, [period, stats12m]);

  const periodIncome  = periodStats.map((s) => s.income);
  const periodExpense = periodStats.map((s) => s.expense);
  const periodMonths  = periodStats.map((s) => s.label);

  const totalIncome  = periodIncome.reduce((s, v) => s + v, 0);
  const totalExpense = periodExpense.reduce((s, v) => s + v, 0);
  const savingsRate  = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  const totalInvested = investments.reduce((s, a) => s + a.qty * a.price, 0);

  const catTotals = useMemo(() =>
    categories
      .filter((c) => c.type === 'out')
      .map((c) => {
        const v = transactions
          .filter((t) => {
            if (t.categoryId !== c.id || t.amount >= 0) return false;
            const [ty, tm] = t.date.split('-').map(Number);
            return periodStats.some((s) => s.year === ty && s.month === tm);
          })
          .reduce((s, t) => s + Math.abs(t.amount), 0);
        return { label: c.name, value: v, color: c.color };
      })
      .sort((a, b) => b.value - a.value),
    [transactions, categories, periodStats],
  );

  const segmentsTotal = catTotals.reduce((a, b) => a + b.value, 0);

  const quarterlyData = useMemo(() => {
    const now = new Date();
    const labels: string[] = [];
    const values: number[] = [];
    let cumulative = 0;
    for (let i = 7; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i * 3, 1);
      const y = d.getFullYear();
      const qFirst = Math.floor(d.getMonth() / 3) * 3;
      const q = qFirst / 3 + 1;
      const net = transactions
        .filter((t) => {
          const [ty, tm] = t.date.split('-').map(Number);
          return ty === y && tm >= qFirst + 1 && tm <= qFirst + 3;
        })
        .reduce((s, t) => s + t.amount, 0);
      cumulative += net;
      labels.push(`T${q}·${String(y).slice(2)}`);
      values.push(cumulative);
    }
    return { labels, values };
  }, [transactions]);

  const monthlyCumulative = useMemo(() =>
    stats12m.reduce<number[]>((acc, s, i) => {
      const prev = acc[i - 1] ?? 0;
      acc.push(prev + s.income - s.expense);
      return acc;
    }, []),
  [stats12m]);

  const nwData   = nwView === 'quarterly' ? quarterlyData.values : monthlyCumulative;
  const nwLabels = nwView === 'quarterly' ? quarterlyData.labels : stats12m.map((s) => s.label);

  const handlePDF = () => {
    window.print();
  };

  return (
    <Page>
      <PageHead>
        <div>
          <h1>Relatórios</h1>
          <div className="sub">Análise detalhada do seu período. Personalize e exporte.</div>
        </div>
        <div className="right">
          <Segmented
            value={period}
            options={[
              { value: 'monthly',   label: 'Mensal' },
              { value: 'quarterly', label: 'Trimestral' },
              { value: 'yearly',    label: 'Anual' },
            ]}
            onChange={setPeriod}
          />
          <Button $variant="ghost" onClick={handlePDF}><DownloadIcon size={14} /> PDF</Button>
        </div>
      </PageHead>

      <Grid $cols={4}>
        <Card>
          <CardTitle>Receita total</CardTitle>
          <Num style={{ display: 'block', fontSize: 28, marginTop: 8, fontWeight: 500, color: '#4ADE80' }}>
            {hideBalances ? <HiddenVal>R$ 89.400,00</HiddenVal> : formatBRL(totalIncome)}
          </Num>
          <div style={{ marginTop: 14 }}>
            <Sparkline data={periodIncome} width={200} height={36} />
          </div>
        </Card>
        <Card>
          <CardTitle>Despesa total</CardTitle>
          <Num style={{ display: 'block', fontSize: 28, marginTop: 8, fontWeight: 500, color: '#FB7185' }}>
            {hideBalances ? <HiddenVal>R$ 89.400,00</HiddenVal> : formatBRL(totalExpense)}
          </Num>
          <div style={{ marginTop: 14 }}>
            <Sparkline data={periodExpense} color="#6b6b76" width={200} height={36} />
          </div>
        </Card>
        <Card>
          <CardTitle>Margem líquida</CardTitle>
          <Num style={{ display: 'block', fontSize: 28, marginTop: 8, fontWeight: 500, color: '#4ADE80' }}>
            {totalIncome > 0 ? (((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1) : '0.0'}%
          </Num>
          <div style={{ fontSize: 12, opacity: 0.6, marginTop: 14 }}>
            receita – despesa / receita
          </div>
        </Card>
        <Card>
          <CardTitle>Taxa de poupança</CardTitle>
          <Num style={{ display: 'block', fontSize: 28, marginTop: 8, fontWeight: 500, color: 'var(--accent)' }}>
            {savingsRate.toFixed(1)}%
          </Num>
          <div style={{ fontSize: 12, opacity: 0.6, marginTop: 14 }}>
            meta: 30%
          </div>
        </Card>
      </Grid>

      <Card>
        <CardHead style={{ marginBottom: 8 }}>
          <CardTitle>Patrimônio líquido</CardTitle>
          <Segmented
            value={nwView}
            options={[
              { value: 'quarterly', label: 'Trimestral' },
              { value: 'monthly',   label: 'Mensal' },
            ]}
            onChange={setNwView}
          />
        </CardHead>
        <Num style={{ fontSize: 32, fontWeight: 500, letterSpacing: '-0.04em' }}>
          {hideBalances ? (
            <HiddenVal>R$ 82.150,00</HiddenVal>
          ) : (
            formatBRL(totalInvested)
          )}
        </Num>
        <div style={{ marginTop: 18 }}>
          <AreaTrendChart
            data={nwData}
            labels={nwLabels}
            height={260}
          />
        </div>
      </Card>

      <Grid12>
        <Col $span={7}>
          <Card>
            <CardHead>
              <CardTitle>
                Receitas vs Despesas ·{' '}
                {period === 'monthly' ? 'mês atual' : period === 'quarterly' ? 'últimos 3 meses' : '12 meses'}
              </CardTitle>
            </CardHead>
            {totalIncome > 0 || totalExpense > 0 ? (
              <IncomeExpenseBars
                income={periodIncome}
                expense={periodExpense}
                labels={periodMonths}
                height={260}
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 24px', gap: 8, opacity: 0.45, fontSize: 13 }}>
                <span style={{ fontSize: 28 }}>📈</span>
                <span>Sem dados no período selecionado.</span>
              </div>
            )}
          </Card>
        </Col>
        <Col $span={5}>
          <Card>
            <CardHead>
              <CardTitle>Distribuição de despesas</CardTitle>
              <Chip>{period === 'monthly' ? 'Mensal' : period === 'quarterly' ? 'Trimestral' : 'Anual'}</Chip>
            </CardHead>
            {segmentsTotal > 0 ? (
              <>
                <div style={{ display: 'grid', placeItems: 'center', padding: '12px 0' }}>
                  <DonutChart segments={catTotals.filter((s) => s.value > 0)} size={210} thickness={26} />
                </div>
                <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {catTotals.filter((s) => s.value > 0).map((s) => (
                    <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
                        <span style={{ opacity: 0.85 }}>{s.label}</span>
                      </div>
                      <Num>{((s.value / segmentsTotal) * 100).toFixed(1)}%</Num>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 24px', gap: 8, opacity: 0.45, fontSize: 13 }}>
                <span style={{ fontSize: 28 }}>🗂️</span>
                <span>Sem despesas no período.</span>
              </div>
            )}
          </Card>
        </Col>
      </Grid12>

      <Card>
        <CardHead>
          <CardTitle>
            Resumo por conta ·{' '}
            {period === 'monthly' ? 'mês atual' : period === 'quarterly' ? 'últimos 3 meses' : '12 meses'}
          </CardTitle>
        </CardHead>
        <TableScroll>
        <Table>
          <thead>
            <tr>
              <th>Conta</th>
              <th style={{ textAlign: 'right' }}>Transações</th>
              <th style={{ textAlign: 'right' }}>Entradas</th>
              <th style={{ textAlign: 'right' }}>Saídas</th>
              <th style={{ textAlign: 'right' }}>Saldo do período</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((acc) => {
              const items = transactions.filter((t) => {
                if (t.accountId !== acc.id) return false;
                const [ty, tm] = t.date.split('-').map(Number);
                return periodStats.some((s) => s.year === ty && s.month === tm);
              });
              const ins  = items.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
              const outs = items.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
              const balance = ins - outs;
              return (
                <tr key={acc.id}>
                  <td style={{ fontWeight: 500 }}>{acc.name}</td>
                  <td style={{ textAlign: 'right', opacity: 0.7 }}><Num>{items.length}</Num></td>
                  <td style={{ textAlign: 'right' }}><Num style={{ color: '#4ADE80' }}>{hideBalances ? <HiddenVal>R$ 0.000</HiddenVal> : formatBRLShort(ins)}</Num></td>
                  <td style={{ textAlign: 'right' }}><Num style={{ color: '#FB7185' }}>{hideBalances ? <HiddenVal>R$ 0.000</HiddenVal> : formatBRLShort(outs)}</Num></td>
                  <td style={{ textAlign: 'right' }}>
                    <Num style={{ fontWeight: 500, color: balance < 0 ? '#FB7185' : '#4ADE80' }}>
                      {hideBalances ? <HiddenVal>R$ 0.000,00</HiddenVal> : (balance >= 0 ? '+' : '') + formatBRL(balance)}
                    </Num>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
        </TableScroll>
      </Card>
    </Page>
  );
}
