import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { Page, PageHead, Grid, Grid12, Col } from '@/components/layout/AppShell';
import {
  Button,
  Card,
  CardHead,
  CardTitle,
  Chip,
  HiddenVal,
  Num,
  ProgressBar,
  Segmented,
  Table,
  TableScroll,
  CategoryTag,
} from '@/components/ui';
import { PlusIcon } from '@/components/icons';
import { KpiCard } from '@/components/kpi/KpiCard';
import { AreaTrendChart, DonutChart, IncomeExpenseBars } from '@/components/charts';
import { AddTransactionModal } from '@/components/transactions/AddTransactionModal';
import { useApp } from '@/hooks/useApp';
import { useAuth } from '@/hooks/useAuth';
import { useThemeContext } from '@/hooks/useThemeContext';
import { formatBRL, formatBRLShort, formatDateShort, toISODate } from '@/utils/format';
import { monthlyStats, dailyNetFlow, dailyAmounts } from '@/utils/stats';

const Hello = styled.div`
  h1 { letter-spacing: -0.025em; }
`;

const FlowNum = styled(Num)`
  display: block;
  font-size: 22px;
  font-weight: 500;
  margin-top: 6px;
`;

const LegendDot = styled.span<{ $color: string }>`
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: ${({ $color }) => $color};
  display: inline-block;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 48px 24px;
  opacity: 0.45;
  font-size: 13px;
`;

const RANGE_LABELS: Record<string, string> = {
  '7d': 'nos últimos 7 dias',
  '30d': 'nos últimos 30 dias',
  '90d': 'nos últimos 90 dias',
  '12m': 'nos últimos 12 meses',
};

const RANGE_KPI_LABEL: Record<string, string> = {
  '7d': '· semana',
  '30d': '· mês',
  '90d': '· trimestre',
  '12m': '· ano',
};

export function Dashboard() {
  const { user } = useAuth();
  const { hideBalances } = useThemeContext();
  const { transactions, goals, investments, getCategory, getAccount } = useApp();
  const [range, setRange] = useState<'7d' | '30d' | '90d' | '12m'>('30d');
  const [modalOpen, setModalOpen] = useState(false);

  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth() + 1;

  const monthTx = transactions.filter((t) => {
    const [y, m] = t.date.split('-').map(Number);
    return y === curYear && m === curMonth;
  });

  const computedIncome  = monthTx.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const computedExpense = monthTx.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
  const computedInvested = investments.reduce((s, a) => s + a.qty * a.price, 0);

  const expenseByCat = useMemo(() => {
    const spend: Record<string, number> = {};
    monthTx.filter((t) => t.amount < 0).forEach((t) => {
      spend[t.categoryId] = (spend[t.categoryId] ?? 0) + Math.abs(t.amount);
    });
    return Object.entries(spend)
      .map(([catId, value]) => {
        const c = getCategory(catId);
        if (!c) return null;
        return { label: c.name, value, color: c.color };
      })
      .filter(Boolean)
      .sort((a, b) => b!.value - a!.value) as { label: string; value: number; color: string }[];
  }, [monthTx, getCategory]);

  const stats12m = useMemo(() => monthlyStats(transactions, 12), [transactions]);
  const realIncomeSeries  = stats12m.map((d) => d.income);
  const realExpenseSeries = stats12m.map((d) => d.expense);
  const realMonths        = stats12m.map((d) => d.label);

  const { flowData, flowValue } = useMemo(() => {
    const sum = (values: number[]) => values.reduce((s, v) => s + v, 0);
    switch (range) {
      case '7d': {
        const flowData = dailyNetFlow(transactions, 7);
        return { flowData, flowValue: sum(flowData) };
      }
      case '90d': {
        const stats = monthlyStats(transactions, 3);
        return {
          flowData: stats.map((d) => d.income - d.expense),
          flowValue: stats.reduce((s, d) => s + d.income - d.expense, 0),
        };
      }
      case '12m':
        return {
          flowData: realIncomeSeries.map((inc, i) => inc - realExpenseSeries[i]),
          flowValue: realIncomeSeries.reduce((s, v) => s + v, 0) - realExpenseSeries.reduce((s, v) => s + v, 0),
        };
      default: {
        const flowData = dailyNetFlow(transactions, 30);
        return { flowData, flowValue: sum(flowData) };
      }
    }
  }, [range, transactions, realIncomeSeries, realExpenseSeries]);

  const kpiSparks = useMemo(() => {
    const cumulative = (arr: number[]) =>
      arr.reduce<number[]>((a, v, i) => { a.push((a[i - 1] ?? 0) + v); return a; }, []);

    if (range === '7d') {
      const inc = dailyAmounts(transactions, 7, 'income');
      const exp = dailyAmounts(transactions, 7, 'expense');
      const net = dailyNetFlow(transactions, 7);
      return { income: inc, expense: exp, balance: net, invest: cumulative(net) };
    }
    if (range === '90d') {
      const s = monthlyStats(transactions, 3);
      const net = s.map((d) => d.income - d.expense);
      return { income: s.map((d) => d.income), expense: s.map((d) => d.expense), balance: net, invest: cumulative(net) };
    }
    if (range === '12m') {
      const net = stats12m.map((d) => d.income - d.expense);
      return { income: stats12m.map((d) => d.income), expense: stats12m.map((d) => d.expense), balance: net, invest: cumulative(net) };
    }
    // 30d default
    const inc = dailyAmounts(transactions, 30, 'income');
    const exp = dailyAmounts(transactions, 30, 'expense');
    const net = dailyNetFlow(transactions, 30);
    return { income: inc, expense: exp, balance: net, invest: cumulative(net) };
  }, [range, transactions, stats12m]);

  const kpiTotals = useMemo(() => {
    if (range === '7d') {
      const ago = new Date(); ago.setDate(ago.getDate() - 6);
      const agoStr = toISODate(ago);
      const txs = transactions.filter((t) => t.date >= agoStr && t.date <= toISODate(new Date()));
      return {
        income: txs.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0),
        expense: txs.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0),
      };
    }
    if (range === '90d') {
      const s = monthlyStats(transactions, 3);
      return { income: s.reduce((a, d) => a + d.income, 0), expense: s.reduce((a, d) => a + d.expense, 0) };
    }
    if (range === '12m') {
      return { income: stats12m.reduce((a, d) => a + d.income, 0), expense: stats12m.reduce((a, d) => a + d.expense, 0) };
    }
    return { income: computedIncome, expense: computedExpense };
  }, [range, transactions, stats12m, computedIncome, computedExpense]);
  const firstName = user?.displayName?.split(' ')[0] ?? 'Usuário';
  const monthName = now.toLocaleDateString('pt-BR', { month: 'long' });

  return (
    <Page>
      <PageHead>
        <Hello>
          <h1>Olá, {firstName}</h1>
          <div className="sub">Resumo das suas finanças em {monthName} · {curYear}.</div>
        </Hello>
        <div className="right">
          <Segmented
            value={range}
            options={[
              { value: '7d', label: 'Semanal' },
              { value: '30d', label: 'Mensal' },
              { value: '90d', label: 'Trimestral' },
              { value: '12m', label: 'Anual' },
            ]}
            onChange={setRange}
          />
          <Button $variant="primary" onClick={() => setModalOpen(true)}>
            <PlusIcon size={14} /> Nova transação
          </Button>
        </div>
      </PageHead>

      <Grid $cols={4}>
        <KpiCard label={`Receitas ${RANGE_KPI_LABEL[range]}`}  value={formatBRL(kpiTotals.income)}                         spark={kpiSparks.income}   sparkColor="#4ADE80" valueColor="#4ADE80" animKey={`income-${range}`} />
        <KpiCard label={`Despesas ${RANGE_KPI_LABEL[range]}`}  value={formatBRL(kpiTotals.expense)}  inverse               spark={kpiSparks.expense}  sparkColor="#6b6b76" valueColor="#FB7185" animKey={`expense-${range}`} />
        <KpiCard label={`Saldo ${RANGE_KPI_LABEL[range]}`}     value={formatBRL(kpiTotals.income - kpiTotals.expense)}     spark={kpiSparks.balance}  animKey={`balance-${range}`} />
        <KpiCard label="Investido"                             value={formatBRL(computedInvested)}                         spark={kpiSparks.invest}   animKey={`invest-${range}`} />
      </Grid>

      <Grid12>
        <Col $span={8}>
          <Card>
            <CardHead>
              <div>
                <CardTitle>Fluxo de caixa</CardTitle>
                <FlowNum>
                  {hideBalances ? (
                    <HiddenVal>R$ 0.000,00</HiddenVal>
                  ) : (
                    (flowValue >= 0 ? '+ ' : '') + formatBRL(flowValue)
                  )}
                </FlowNum>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4, opacity: 0.7 }}>
                  {RANGE_LABELS[range]}
                </div>
              </div>
            </CardHead>
            {flowData.some((v) => v !== 0) ? (
              <AreaTrendChart data={flowData} height={240} />
            ) : (
              <EmptyState>
                <span style={{ fontSize: 28 }}>📊</span>
                <span>Sem movimentações no período</span>
              </EmptyState>
            )}
          </Card>
        </Col>
        <Col $span={4}>
          <Card>
            <CardHead>
              <CardTitle>Despesas por categoria</CardTitle>
              <Chip>{monthName}</Chip>
            </CardHead>
            {expenseByCat.length > 0 ? (
              <>
                <div style={{ display: 'grid', placeItems: 'center', padding: '8px 0 16px' }}>
                  <DonutChart segments={expenseByCat} size={180} thickness={22} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {expenseByCat.slice(0, 4).map((s) => (
                    <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <LegendDot $color={s.color} />
                        <span style={{ opacity: 0.85 }}>{s.label}</span>
                      </div>
                      <Num style={{ color: '#FB7185' }}>{hideBalances ? <HiddenVal>R$ 000</HiddenVal> : formatBRLShort(s.value)}</Num>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState>
                <span style={{ fontSize: 28 }}>🗂️</span>
                <span>Nenhum orçamento cadastrado</span>
              </EmptyState>
            )}
          </Card>
        </Col>
      </Grid12>

      <Grid12>
        <Col $span={7}>
          <Card>
            <CardHead>
              <CardTitle>Receitas vs Despesas · últimos 12 meses</CardTitle>
            </CardHead>
            {realIncomeSeries.some((v) => v > 0) || realExpenseSeries.some((v) => v > 0) ? (
              <IncomeExpenseBars income={realIncomeSeries} expense={realExpenseSeries} labels={realMonths} height={250} />
            ) : (
              <EmptyState>
                <span style={{ fontSize: 28 }}>📈</span>
                <span>Sem dados de receitas ou despesas nos últimos 12 meses</span>
              </EmptyState>
            )}
          </Card>
        </Col>
        <Col $span={5}>
          <Card>
            <CardHead>
              <CardTitle>Próximas metas</CardTitle>
            </CardHead>
            {goals.length > 0 ? (
              <div>
                {goals.slice(0, 3).map((g) => {
                  const pct = Math.min(1, g.current / g.target);
                  return (
                    <div key={g.id} style={{ padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <div style={{ fontWeight: 500 }}>{g.name}</div>
                        <Num style={{ opacity: 0.8 }}>{(pct * 100).toFixed(0)}%</Num>
                      </div>
                      <ProgressBar value={pct} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, opacity: 0.7 }}>
                        <Num>
                          {hideBalances ? <HiddenVal>R$ 00.000</HiddenVal> : formatBRLShort(g.current)}
                          {' / '}
                          {formatBRLShort(g.target)}
                        </Num>
                        <span>até {g.deadline}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState>
                <span style={{ fontSize: 28 }}>🎯</span>
                <span>Nenhuma meta cadastrada ainda</span>
              </EmptyState>
            )}
          </Card>
        </Col>
      </Grid12>

      <Card>
        <CardHead>
          <CardTitle>Transações recentes</CardTitle>
        </CardHead>
        {transactions.length > 0 ? (
          <TableScroll>
          <Table>
            <thead>
              <tr>
                <th style={{ width: 110 }}>Data</th>
                <th>Descrição</th>
                <th>Categoria</th>
                <th>Conta</th>
                <th style={{ textAlign: 'right' }}>Valor</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 6).map((t) => {
                const c = getCategory(t.categoryId);
                const a = getAccount(t.accountId);
                return (
                  <tr key={t.id}>
                    <td><Num style={{ opacity: 0.6 }}>{formatDateShort(t.date)}</Num></td>
                    <td style={{ fontWeight: 500 }}>{t.description}</td>
                    <td>{c && <CategoryTag $color={c.color}>{c.name}</CategoryTag>}</td>
                    <td style={{ opacity: 0.7 }}>{a?.name ?? '—'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <Num style={{ color: t.amount >= 0 ? '#4ADE80' : '#FB7185', fontWeight: 500 }}>
                        {hideBalances ? <HiddenVal>R$ 0.000,00</HiddenVal> : (t.amount >= 0 ? '+' : '') + formatBRL(t.amount)}
                      </Num>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          </TableScroll>
        ) : (
          <EmptyState>
            <span style={{ fontSize: 28 }}>💳</span>
            <span>Nenhuma transação ainda. Clique em "Nova transação" para começar.</span>
          </EmptyState>
        )}
      </Card>

      {modalOpen && <AddTransactionModal onClose={() => setModalOpen(false)} />}
    </Page>
  );
}
