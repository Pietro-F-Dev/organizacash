import { useMemo, useState } from 'react';
import styled, { css } from 'styled-components';
import { Page, PageHead, Grid } from '@/components/layout/AppShell';
import {
  Button,
  Card,
  CardHead,
  CardTitle,
  Chip,
  CurrencyInput,
  Field,
  HiddenVal,
  Modal,
  ModalActions,
  Num,
  ProgressBar,
  Select,
} from '@/components/ui';
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, TrashIcon } from '@/components/icons';

const MonthNav = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 2px;
`;

const MonthLabel = styled.span`
  font-size: 13px;
  font-weight: 500;
  min-width: 96px;
  text-align: center;
  color: ${({ theme }) => theme.colors.text2};
`;

const PT_MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
import { StackedBar } from '@/components/charts';
import { useApp } from '@/hooks/useApp';
import { useThemeContext } from '@/hooks/useThemeContext';
import { formatBRL, formatBRLShort } from '@/utils/format';
import { daysRemainingInMonth } from '@/utils/stats';

type BudgetStatus = 'safe' | 'warn' | 'near' | 'over';

function getBudgetStatus(pct: number): BudgetStatus {
  if (pct >= 100) return 'over';
  if (pct >= 80)  return 'near';
  if (pct >= 60)  return 'warn';
  return 'safe';
}

const BUDGET_STATUS_COLOR: Record<BudgetStatus, string | null> = {
  safe: null,
  warn: '#EAB308',
  near: '#F97316',
  over: '#FB7185',
};

const BUDGET_STATUS_LABEL: Record<BudgetStatus, string> = {
  safe: 'em dia',
  warn: 'atenção',
  near: 'quase no limite',
  over: 'excedido',
};

const BudgetCard = styled(Card)<{ $status: BudgetStatus }>`
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: ${({ $status }) =>
      $status === 'over' ? '#FB7185' :
      $status === 'near' ? '#F97316' :
      $status === 'warn' ? '#EAB308' :
      'transparent'};
    border-radius: 12px 12px 0 0;
    transition: background 0.3s;
  }
`;

const CatBadge = styled.div<{ $color: string; $statusColor?: string | null }>`
  width: 40px;
  height: 40px;
  border-radius: 9px;
  background: ${({ $color, $statusColor }) => ($statusColor ?? $color) + '24'};
  color: ${({ $color, $statusColor }) => $statusColor ?? $color};
  display: grid;
  place-items: center;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-weight: 600;
  font-size: 13px;
  transition: background 0.3s, color 0.3s;

  ${({ $statusColor }) => $statusColor && css`
    box-shadow: 0 0 0 1px ${$statusColor}44;
  `}
`;

function AddBudgetModal({ onClose }: { onClose: () => void }) {
  const { categories, budgets, addBudget } = useApp();

  const availableCats = categories.filter(
    (c) => c.type === 'out' && !budgets.some((b) => b.categoryId === c.id),
  );

  const [categoryId, setCategoryId] = useState(availableCats[0]?.id ?? '');
  const [limit, setLimit] = useState(0);

  const handleSave = () => {
    if (!categoryId) return;
    addBudget({
      categoryId,
      limit: limit || 500,
      spent: 0,
    });
    onClose();
  };

  if (availableCats.length === 0) {
    return (
      <Modal title="Novo orçamento" onClose={onClose}>
        <p style={{ opacity: 0.7, fontSize: 14 }}>
          Todas as categorias de despesa já possuem orçamento definido.
        </p>
        <ModalActions>
          <Button $variant="ghost" onClick={onClose}>Fechar</Button>
        </ModalActions>
      </Modal>
    );
  }

  return (
    <Modal title="Novo orçamento" onClose={onClose}>
      <Field>
        <label>Categoria</label>
        <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          {availableCats.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
      </Field>
      <Field>
        <label>Limite mensal (R$)</label>
        <CurrencyInput value={limit} onChange={setLimit} autoFocus />
      </Field>
      <ModalActions>
        <Button $variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button $variant="primary" onClick={handleSave}>
          Criar orçamento
        </Button>
      </ModalActions>
    </Modal>
  );
}

export function Orcamentos() {
  const { budgets, transactions, getCategory, removeBudget } = useApp();
  const { hideBalances } = useThemeContext();
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth() + 1);

  const goPrev = () => {
    if (selectedMonth === 1) { setSelectedMonth(12); setSelectedYear((y) => y - 1); }
    else setSelectedMonth((m) => m - 1);
  };

  const goNext = () => {
    if (selectedMonth === 12) { setSelectedMonth(1); setSelectedYear((y) => y + 1); }
    else setSelectedMonth((m) => m + 1);
  };

  const computedBudgets = useMemo(() =>
    budgets.map((b) => {
      const spent = transactions
        .filter((t) => {
          const [y, m] = t.date.split('-').map(Number);
          return t.categoryId === b.categoryId && y === selectedYear && m === selectedMonth && t.amount < 0;
        })
        .reduce((s, t) => s + Math.abs(t.amount), 0);
      return { ...b, spent };
    }),
    [budgets, transactions, selectedYear, selectedMonth],
  );

  const totalLimit = computedBudgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = computedBudgets.reduce((s, b) => s + b.spent, 0);
  const overallPct = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;

  const stacked = computedBudgets
    .map((b) => {
      const c = getCategory(b.categoryId);
      if (!c) return null;
      return { label: c.name, value: b.spent, color: c.color };
    })
    .filter(Boolean) as { label: string; value: number; color: string }[];

  return (
    <Page>
      <PageHead>
        <div>
          <h1>Orçamentos</h1>
          <div className="sub">
            Limites mensais por categoria · {PT_MONTHS[selectedMonth - 1]} {selectedYear}
          </div>
        </div>
        <div className="right">
          <MonthNav>
            <Button $variant="ghost" $iconOnly onClick={goPrev}>
              <ChevronLeftIcon size={14} />
            </Button>
            <MonthLabel>{PT_MONTHS[selectedMonth - 1]} {selectedYear}</MonthLabel>
            <Button $variant="ghost" $iconOnly onClick={goNext}>
              <ChevronRightIcon size={14} />
            </Button>
          </MonthNav>
          <Button $variant="primary" onClick={() => setAddModalOpen(true)}>
            <PlusIcon size={14} /> Novo orçamento
          </Button>
        </div>
      </PageHead>

      <Card>
        <CardHead>
          <div>
            <CardTitle>Orçamento total do mês</CardTitle>
            <Num
              style={{
                display: 'block',
                fontSize: 32,
                fontWeight: 500,
                marginTop: 8,
                letterSpacing: '-0.04em',
              }}
            >
              {hideBalances ? <HiddenVal>R$ 4.330,00</HiddenVal> : formatBRL(totalSpent)}
              <span style={{ fontSize: 16, marginLeft: 8, opacity: 0.6 }}>
                / {hideBalances ? <HiddenVal>R$ 6.300,00</HiddenVal> : formatBRL(totalLimit)}
              </span>
            </Num>
          </div>
          {(() => {
            const overallStatus = getBudgetStatus(overallPct);
            const overallColor = BUDGET_STATUS_COLOR[overallStatus] ?? 'var(--accent)';
            return (
              <div style={{ textAlign: 'right' }}>
                <Num style={{ fontSize: 28, color: overallColor, fontWeight: 500, transition: 'color 0.3s' }}>
                  {overallPct.toFixed(0)}%
                </Num>
                <div style={{ fontSize: 12, marginTop: 4, color: overallStatus === 'safe' ? undefined : overallColor, opacity: overallStatus === 'safe' ? 0.6 : 1, fontWeight: overallStatus !== 'safe' ? 500 : undefined }}>
                  {BUDGET_STATUS_LABEL[overallStatus]}
                </div>
              </div>
            );
          })()}
        </CardHead>
        <div style={{ marginTop: 16 }}>
          <StackedBar segments={stacked} />
        </div>
        <div style={{ marginTop: 14, display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 12, opacity: 0.7 }}>
          {stacked.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
              <span>{s.label}</span>
              <Num>{hideBalances ? <HiddenVal>R$ 000</HiddenVal> : formatBRLShort(s.value)}</Num>
            </div>
          ))}
        </div>
      </Card>

      <Grid $cols={2}>
        {computedBudgets.map((b, i) => {
          const c = getCategory(b.categoryId);
          if (!c) return null;
          const pct = (b.spent / b.limit) * 100;
          const status = getBudgetStatus(pct);
          const statusColor = BUDGET_STATUS_COLOR[status];
          const displayColor = statusColor ?? c.color;
          const remaining = b.limit - b.spent;
          return (
            <BudgetCard key={i} $status={status}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  <CatBadge $color={c.color} $statusColor={statusColor}>
                    {c.name.slice(0, 2).toUpperCase()}
                  </CatBadge>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: 15 }}>{c.name}</div>
                    <div style={{ fontSize: 12, opacity: 0.6, marginTop: 2 }}>
                      Limite mensal · {formatBRLShort(b.limit)}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <Chip $variant={status === 'over' ? 'negative' : status === 'safe' ? 'positive' : 'warning'}>
                    {BUDGET_STATUS_LABEL[status]}
                  </Chip>
                  <Button
                    $variant="ghost"
                    $iconOnly
                    style={{ color: '#FB7185' }}
                    onClick={() => b.id && removeBudget(b.id)}
                  >
                    <TrashIcon size={13} />
                  </Button>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  marginTop: 22,
                  marginBottom: 12,
                }}
              >
                <Num style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-0.03em', color: displayColor, transition: 'color 0.3s' }}>
                  {hideBalances ? <HiddenVal>R$ 000</HiddenVal> : formatBRL(b.spent)}
                </Num>
                <Num style={{ fontSize: 14, color: displayColor, opacity: status === 'safe' ? 0.8 : 1, fontWeight: status !== 'safe' ? 600 : undefined, transition: 'color 0.3s' }}>
                  {pct.toFixed(0)}%
                </Num>
              </div>

              <ProgressBar
                value={Math.min(100, pct)}
                percent
                size="thick"
                color={displayColor}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 12, opacity: 0.7 }}>
                <span>
                  {remaining >= 0 ? 'restam ' : 'excedeu '}
                  <Num style={{ color: statusColor ?? undefined, fontWeight: status !== 'safe' ? 600 : undefined }}>
                    {hideBalances ? <HiddenVal>R$ 000</HiddenVal> : formatBRLShort(Math.abs(remaining))}
                  </Num>
                </span>
                <span>{daysRemainingInMonth(selectedYear, selectedMonth)} dias restantes</span>
              </div>
            </BudgetCard>
          );
        })}
      </Grid>

      {addModalOpen && <AddBudgetModal onClose={() => setAddModalOpen(false)} />}
    </Page>
  );
}
