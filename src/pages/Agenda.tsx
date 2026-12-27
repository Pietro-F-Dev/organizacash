import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { Page, PageHead } from '@/components/layout/AppShell';
import {
  Button,
  Card,
  CategoryTag,
  Field,
  FieldRow,
  Modal,
  ModalActions,
  Num,
  Segmented,
  Select,
  Input,
  CurrencyInput,
} from '@/components/ui';
import { CheckIcon, PlusIcon, TrashIcon, EditIcon } from '@/components/icons';
import { useApp } from '@/hooks/useApp';
import { useRecurring, projectOccurrences } from '@/hooks/useRecurring';
import { formatBRL, toISODate } from '@/utils/format';
import type { RecurringFrequency, RecurringTransaction, TransactionType } from '@/types';

const PT_MONTHS_SHORT = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const PT_WEEKDAYS = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const FREQ_LABEL: Record<RecurringFrequency, string> = {
  weekly: 'Semanal',
  monthly: 'Mensal',
  yearly: 'Anual',
};

function formatAgendaDate(d: Date) {
  const today = new Date(); today.setHours(0,0,0,0);
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  if (d.getTime() === today.getTime()) return 'Hoje';
  if (d.getTime() === tomorrow.getTime()) return 'Amanhã';
  return `${PT_WEEKDAYS[d.getDay()]}, ${d.getDate()} ${PT_MONTHS_SHORT[d.getMonth()]}`;
}

/* ── Styled ── */

const EmptyWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 64px 24px;
  opacity: 0.5;
  font-size: 13px;
  text-align: center;
`;

const DateGroup = styled.div`
  margin-bottom: 4px;
`;

const DateLabel = styled.div`
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.colors.text3};
  padding: 0 0 10px 0;
`;

const AgendaItem = styled.div<{ $pastDue: boolean; $paid: boolean }>`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 10px;
  border: 1px solid ${({ theme, $pastDue, $paid }) =>
    $paid ? theme.colors.border :
    $pastDue ? '#FB7185' + '44' :
    theme.colors.border};
  background: ${({ theme, $paid }) => $paid ? theme.colors.hover : theme.colors.surface};
  margin-bottom: 8px;
  opacity: ${({ $paid }) => $paid ? 0.5 : 1};
  transition: opacity 0.2s;
`;

const ItemIcon = styled.div<{ $income: boolean }>`
  width: 36px;
  height: 36px;
  border-radius: 10px;
  flex-shrink: 0;
  background: ${({ $income }) => $income ? '#4ADE80' + '18' : '#FB7185' + '18'};
  color: ${({ $income }) => $income ? '#4ADE80' : '#FB7185'};
  display: grid;
  place-items: center;
  font-size: 16px;
  font-weight: 700;
`;

const ItemBody = styled.div`
  flex: 1;
  min-width: 0;
`;

const ItemDesc = styled.div`
  font-weight: 500;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ItemMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  flex-wrap: wrap;
`;

const FreqBadge = styled.span`
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.colors.text3};
  background: ${({ theme }) => theme.colors.surface2};
  border-radius: 4px;
  padding: 1px 5px;
`;

const PastDueBadge = styled.span`
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #FB7185;
  background: ${'#FB7185' + '18'};
  border-radius: 4px;
  padding: 1px 5px;
`;

const ItemAmount = styled(Num)<{ $income: boolean }>`
  font-size: 15px;
  font-weight: 600;
  color: ${({ $income }) => $income ? '#4ADE80' : '#FB7185'};
  flex-shrink: 0;
`;

const RecurringRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  &:last-child { border-bottom: none; }
`;

/* ── Recurring form state ── */

interface FormState {
  description: string;
  type: TransactionType;
  amount: number; // always positive; `type` gives the sign
  categoryId: string;
  accountId: string;
  frequency: RecurringFrequency;
  dayOfMonth: number;
  monthOfYear: number;
  active: boolean;
}

const BLANK: FormState = {
  description: '',
  type: 'out',
  amount: 0,
  categoryId: '',
  accountId: '',
  frequency: 'monthly',
  dayOfMonth: 1,
  monthOfYear: 1,
  active: true,
};

/* ── Component ── */

export function Agenda() {
  const { categories, accounts, addTransaction, getCategory, getAccount } = useApp();
  const { items, add, update, remove, isPaid, markPaid } = useRecurring();

  const [range, setRange] = useState<'15' | '30' | '60'>('30');
  const [showPaid, setShowPaid] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [editItem, setEditItem] = useState<RecurringTransaction | null>(null);
  const [form, setForm] = useState<FormState>(BLANK);
  const [formOpen, setFormOpen] = useState(false);
  const [paying, setPayingKey] = useState<string | null>(null);

  const occurrences = useMemo(
    () => projectOccurrences(items, parseInt(range)),
    [items, range],
  );

  const today = new Date(); today.setHours(0, 0, 0, 0);

  const visible = showPaid ? occurrences : occurrences.filter((o) => !isPaid(o.key));

  const grouped = useMemo(() => {
    const map = new Map<string, typeof visible>();
    for (const o of visible) {
      const ds = toISODate(o.date);
      if (!map.has(ds)) map.set(ds, []);
      map.get(ds)!.push(o);
    }
    return map;
  }, [visible]);

  function openAdd() {
    setForm({ ...BLANK, categoryId: categories.find((c) => c.type === BLANK.type)?.id ?? '', accountId: accounts[0]?.id ?? '' });
    setEditItem(null);
    setFormOpen(true);
  }

  function openEdit(r: RecurringTransaction) {
    setForm({
      description: r.description,
      type: r.amount >= 0 ? 'in' : 'out',
      amount: Math.abs(r.amount),
      categoryId: r.categoryId,
      accountId: r.accountId,
      frequency: r.frequency,
      dayOfMonth: r.dayOfMonth,
      monthOfYear: r.monthOfYear ?? 1,
      active: r.active,
    });
    setEditItem(r);
    setFormOpen(true);
  }

  function handleSaveForm() {
    if (!form.description.trim() || form.amount === 0) return;
    const data: Omit<RecurringTransaction, 'id'> = {
      description: form.description.trim(),
      amount: form.type === 'in' ? form.amount : -form.amount,
      categoryId: form.categoryId,
      accountId: form.accountId,
      frequency: form.frequency,
      dayOfMonth: form.dayOfMonth,
      monthOfYear: form.monthOfYear,
      active: form.active,
    };
    if (editItem) update({ ...data, id: editItem.id });
    else add(data);
    setFormOpen(false);
  }

  async function handlePay(key: string, o: typeof occurrences[0]) {
    setPayingKey(key);
    try {
      const dateStr = toISODate(o.date);
      await addTransaction({
        date: dateStr,
        description: o.item.description,
        amount: o.item.amount,
        categoryId: o.item.categoryId,
        accountId: o.item.accountId,
      });
      markPaid(key);
    } finally {
      setPayingKey(null);
    }
  }

  const incomeCategories = categories.filter((c) => c.type === 'in');
  const expenseCategories = categories.filter((c) => c.type === 'out');

  return (
    <Page>
      <PageHead>
        <div>
          <h1>Agenda</h1>
          <div className="sub">Compromissos financeiros recorrentes e próximas contas.</div>
        </div>
        <div className="right">
          <Button $variant="ghost" onClick={() => setShowPaid((v) => !v)}>
            {showPaid ? 'Ocultar pagos' : 'Mostrar pagos'}
          </Button>
          <Button $variant="ghost" onClick={() => setManageOpen(true)}>
            Gerir recorrentes
          </Button>
          <Button $variant="primary" onClick={openAdd}>
            <PlusIcon size={14} /> Nova recorrência
          </Button>
        </div>
      </PageHead>

      <Segmented
        value={range}
        options={[
          { value: '15', label: 'Próximos 15 dias' },
          { value: '30', label: 'Próximos 30 dias' },
          { value: '60', label: 'Próximos 60 dias' },
        ]}
        onChange={setRange}
      />

      {items.length === 0 ? (
        <Card>
          <EmptyWrap>
            <span style={{ fontSize: 40 }}>📅</span>
            <div style={{ fontWeight: 500 }}>Nenhuma recorrência cadastrada</div>
            <div style={{ opacity: 0.7 }}>Adicione contas e receitas que se repetem todo mês e acompanhe tudo aqui.</div>
            <Button $variant="primary" onClick={openAdd} style={{ marginTop: 8 }}>
              <PlusIcon size={14} /> Criar primeira recorrência
            </Button>
          </EmptyWrap>
        </Card>
      ) : visible.length === 0 ? (
        <Card>
          <EmptyWrap>
            <span style={{ fontSize: 40 }}>✅</span>
            <div style={{ fontWeight: 500 }}>Tudo em dia!</div>
            <div style={{ opacity: 0.7 }}>Nenhum compromisso pendente no período selecionado.</div>
          </EmptyWrap>
        </Card>
      ) : (
        Array.from(grouped.entries()).map(([dateStr, group]) => {
          const d = new Date(dateStr + 'T00:00:00');
          const pastDue = d < today;
          return (
            <DateGroup key={dateStr}>
              <DateLabel>
                {formatAgendaDate(d)}{pastDue && <PastDueBadge style={{ marginLeft: 8 }}>Vencido</PastDueBadge>}
              </DateLabel>
              {group.map((o) => {
                const paid = isPaid(o.key);
                const income = o.item.amount >= 0;
                const cat = getCategory(o.item.categoryId);
                const acc = getAccount(o.item.accountId);
                return (
                  <AgendaItem key={o.key} $pastDue={pastDue && !paid} $paid={paid}>
                    <ItemIcon $income={income}>{income ? '↑' : '↓'}</ItemIcon>
                    <ItemBody>
                      <ItemDesc>{o.item.description}</ItemDesc>
                      <ItemMeta>
                        {cat && <CategoryTag $color={cat.color}>{cat.name}</CategoryTag>}
                        <span style={{ fontSize: 11, opacity: 0.5 }}>{acc?.name}</span>
                        <FreqBadge>{FREQ_LABEL[o.item.frequency]}</FreqBadge>
                        {pastDue && !paid && <PastDueBadge>Atrasado</PastDueBadge>}
                      </ItemMeta>
                    </ItemBody>
                    <ItemAmount $income={income}>
                      {income ? '+' : ''}{formatBRL(o.item.amount)}
                    </ItemAmount>
                    {paid ? (
                      <Button $variant="ghost" $iconOnly disabled style={{ color: '#4ADE80' }}>
                        <CheckIcon size={14} />
                      </Button>
                    ) : (
                      <Button
                        $variant="primary"
                        style={{ fontSize: 12, padding: '6px 12px', height: 32 }}
                        onClick={() => handlePay(o.key, o)}
                        disabled={paying === o.key}
                      >
                        {paying === o.key ? '...' : income ? 'Receber' : 'Pagar'}
                      </Button>
                    )}
                  </AgendaItem>
                );
              })}
            </DateGroup>
          );
        })
      )}

      {/* ── Manage recurring modal ── */}
      {manageOpen && (
        <Modal title="Recorrências cadastradas" onClose={() => setManageOpen(false)}>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0', opacity: 0.5, fontSize: 13 }}>
              Nenhuma recorrência cadastrada.
            </div>
          ) : (
            items.map((r) => {
              const cat = getCategory(r.categoryId);
              return (
                <RecurringRow key={r.id}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 500, fontSize: 13 }}>{r.description}</div>
                    <div style={{ fontSize: 11, opacity: 0.6, marginTop: 2 }}>
                      {FREQ_LABEL[r.frequency]} · dia {r.dayOfMonth}
                      {cat && <> · <CategoryTag $color={cat.color}>{cat.name}</CategoryTag></>}
                    </div>
                  </div>
                  <Num style={{ color: r.amount >= 0 ? '#4ADE80' : '#FB7185', fontWeight: 500, fontSize: 13 }}>
                    {r.amount >= 0 ? '+' : ''}{formatBRL(r.amount)}
                  </Num>
                  <Button $variant="ghost" $iconOnly onClick={() => { setManageOpen(false); openEdit(r); }}>
                    <EditIcon size={13} />
                  </Button>
                  <Button $variant="ghost" $iconOnly style={{ color: '#FB7185' }} onClick={() => remove(r.id)}>
                    <TrashIcon size={13} />
                  </Button>
                </RecurringRow>
              );
            })
          )}
          <ModalActions>
            <Button $variant="ghost" onClick={() => setManageOpen(false)}>Fechar</Button>
            <Button $variant="primary" onClick={() => { setManageOpen(false); openAdd(); }}>
              <PlusIcon size={14} /> Adicionar
            </Button>
          </ModalActions>
        </Modal>
      )}

      {/* ── Add / edit recurring modal ── */}
      {formOpen && (
        <Modal
          title={editItem ? 'Editar recorrência' : 'Nova recorrência'}
          onClose={() => setFormOpen(false)}
        >
          <Field>
            <label>Descrição</label>
            <Input
              placeholder="Ex: Aluguel, Salário cliente..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </Field>
          <FieldRow>
            <Field>
              <label>Valor (R$)</label>
              <CurrencyInput
                value={form.amount}
                onChange={(v) => setForm((p) => ({ ...p, amount: v }))}
              />
            </Field>
            <Field>
              <label>Tipo</label>
              <Select
                value={form.type}
                onChange={(e) => {
                  const type = e.target.value as TransactionType;
                  const categoryId = categories.find((c) => c.type === type)?.id ?? '';
                  setForm((p) => ({ ...p, type, categoryId }));
                }}
              >
                <option value="in">Receita</option>
                <option value="out">Despesa</option>
              </Select>
            </Field>
          </FieldRow>
          <FieldRow>
            <Field>
              <label>Categoria</label>
              <Select value={form.categoryId} onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}>
                {form.type === 'in'
                  ? incomeCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)
                  : expenseCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)
                }
                {(form.type === 'in' ? incomeCategories : expenseCategories).length === 0 &&
                  categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)
                }
              </Select>
            </Field>
            <Field>
              <label>Conta</label>
              <Select value={form.accountId} onChange={(e) => setForm((p) => ({ ...p, accountId: e.target.value }))}>
                {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </Select>
            </Field>
          </FieldRow>
          <FieldRow>
            <Field>
              <label>Frequência</label>
              <Select value={form.frequency} onChange={(e) => setForm((p) => ({ ...p, frequency: e.target.value as RecurringFrequency }))}>
                <option value="monthly">Mensal</option>
                <option value="weekly">Semanal</option>
                <option value="yearly">Anual</option>
              </Select>
            </Field>
            <Field>
              <label>{form.frequency === 'weekly' ? 'Dia da semana' : 'Dia do mês'}</label>
              {form.frequency === 'weekly' ? (
                <Select value={form.dayOfMonth} onChange={(e) => setForm((p) => ({ ...p, dayOfMonth: parseInt(e.target.value) }))}>
                  {PT_WEEKDAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                </Select>
              ) : (
                <Select value={form.dayOfMonth} onChange={(e) => setForm((p) => ({ ...p, dayOfMonth: parseInt(e.target.value) }))}>
                  {Array.from({ length: 28 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{i + 1}</option>
                  ))}
                </Select>
              )}
            </Field>
          </FieldRow>
          {form.frequency === 'yearly' && (
            <Field>
              <label>Mês do ano</label>
              <Select value={form.monthOfYear} onChange={(e) => setForm((p) => ({ ...p, monthOfYear: parseInt(e.target.value) }))}>
                {PT_MONTHS_SHORT.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </Select>
            </Field>
          )}
          <ModalActions>
            <Button $variant="ghost" onClick={() => setFormOpen(false)}>Cancelar</Button>
            <Button $variant="primary" onClick={handleSaveForm} disabled={!form.description.trim() || form.amount === 0}>
              <CheckIcon size={14} /> {editItem ? 'Salvar' : 'Adicionar'}
            </Button>
          </ModalActions>
        </Modal>
      )}
    </Page>
  );
}
