import { useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { Page, PageHead, Grid } from '@/components/layout/AppShell';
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
  ProgressBar,
  Segmented,
  Select,
} from '@/components/ui';
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  EditIcon,
  PlusIcon,
  TrashIcon,
} from '@/components/icons';
import { useApp } from '@/hooks/useApp';
import { useThemeContext } from '@/hooks/useThemeContext';
import { formatBRLShort } from '@/utils/format';
import { monthsUntilDeadline } from '@/utils/stats';
import type { Goal } from '@/types';

const PT_MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const GOAL_ICONS = ['◆', '▣', '●', '▲', '★', '♦', '■', '▶', '✦', '❋'];

type GoalStatus = 'normal' | 'near' | 'complete';

const STATUS_COLOR: Record<GoalStatus, string> = {
  normal: 'transparent',
  near: '#FBBF24',
  complete: '#4ADE80',
};

const completeAnim = keyframes`
  0%   { transform: scale(1);    box-shadow: none;                              opacity: 1; }
  18%  { transform: scale(1.04); box-shadow: 0 0 0 4px #4ADE8055, 0 8px 32px #4ADE8033; opacity: 1; }
  55%  { transform: scale(1.02); box-shadow: 0 0 0 2px #4ADE8033;              opacity: 1; }
  100% { transform: scale(0.88); box-shadow: none;                              opacity: 0; }
`;

const overlayIn = keyframes`
  0%   { opacity: 0; transform: scale(0.4); }
  35%  { opacity: 1; transform: scale(1.15); }
  65%  { opacity: 1; transform: scale(1);   }
  100% { opacity: 0; transform: scale(1.3); }
`;

const GoalCard = styled(Card)<{ $status: GoalStatus; $completing?: boolean }>`
  overflow: hidden;
  ${({ $completing }) => $completing && css`
    animation: ${completeAnim} 0.75s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
    pointer-events: none;
  `}

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: ${({ $status }) => STATUS_COLOR[$status]};
    border-radius: 12px 12px 0 0;
    transition: background 0.3s;
  }
`;

const CompletionOverlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 56px;
  pointer-events: none;
  z-index: 10;
  animation: ${overlayIn} 0.75s ease forwards;
`;

const StatusBadge = styled.span<{ $status: 'near' | 'complete' }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  background: ${({ $status }) => $status === 'complete' ? '#4ADE8022' : '#FBBF2422'};
  color: ${({ $status }) => $status === 'complete' ? '#4ADE80' : '#FBBF24'};
`;

const GoalIcon = styled.div<{ $status?: GoalStatus }>`
  width: 44px;
  height: 44px;
  border-radius: 9px;
  background: ${({ theme, $status }) =>
    $status === 'complete' ? '#4ADE8022' :
    $status === 'near'     ? '#FBBF2422' :
    theme.colors.surface2};
  display: grid;
  place-items: center;
  color: ${({ theme, $status }) =>
    $status === 'complete' ? '#4ADE80' :
    $status === 'near'     ? '#FBBF24'  :
    theme.accent};
  font-size: 18px;
  transition: background 0.3s, color 0.3s;
`;

const InlineEdit = styled(Input)`
  background: transparent;
  border: none;
  border-bottom: 1px dashed ${({ theme }) => theme.accentLine};
  border-radius: 0;
  height: auto;
  padding: 0;
  font-size: inherit;
  width: 100%;

  &:focus {
    background: transparent;
    border-bottom-color: ${({ theme }) => theme.accent};
  }
`;

const IconBtn = styled.button<{ $active?: boolean }>`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  font-size: 18px;
  cursor: pointer;
  background: ${({ theme, $active }) => $active ? theme.accentSoft : theme.colors.surface2};
  border: 2px solid ${({ theme, $active }) => $active ? theme.accentLine : 'transparent'};
  transition: all 0.15s;
  display: grid;
  place-items: center;
`;

const MonthNav = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
`;

const MonthLabel = styled.span`
  font-size: 12px;
  font-weight: 500;
  min-width: 106px;
  text-align: center;
  color: ${({ theme }) => theme.colors.text2};
`;

const DepositRow = styled.div`
  display: flex;
  gap: 6px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const NewBalanceBox = styled.div`
  margin-top: 12px;
  padding: 10px 14px;
  background: ${({ theme }) => theme.colors.surface2};
  border-radius: 8px;
  font-size: 12px;
`;

function CompleteGoalModal({ goal, onClose, onComplete }: {
  goal: Goal;
  onClose: () => void;
  onComplete: (accountId?: string) => void;
}) {
  const { accounts } = useApp();
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');

  return (
    <Modal title="Meta concluída! 🎉" onClose={onClose}>
      <div style={{ padding: '12px 16px', background: '#4ADE8011', border: '1px solid #4ADE8033', borderRadius: 10, marginBottom: 20 }}>
        <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 4 }}>Saldo acumulado</div>
        <Num style={{ fontSize: 22, fontWeight: 600, color: '#4ADE80' }}>
          {formatBRLShort(goal.current)}
        </Num>
        <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>{goal.name}</div>
      </div>
      <Field>
        <label>Transferir para a conta</label>
        <Select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </Select>
      </Field>
      <ModalActions>
        <Button $variant="ghost" onClick={() => onComplete()}>Só remover</Button>
        <Button $variant="primary" onClick={() => onComplete(accountId)} disabled={!accountId}>
          <CheckIcon size={14} /> Transferir e concluir
        </Button>
      </ModalActions>
    </Modal>
  );
}

function DepositModal({ goal, onClose, onDeposit }: {
  goal: Goal;
  onClose: () => void;
  onDeposit: (delta: number) => void;
}) {
  const [amount, setAmount] = useState(0);
  const [mode, setMode] = useState<'add' | 'remove'>('add');

  const delta = mode === 'add' ? Math.abs(amount) : -Math.abs(amount);
  const newCurrent = Math.max(0, goal.current + delta);

  return (
    <Modal title={goal.name} onClose={onClose}>
      <Segmented
        fullWidth
        value={mode}
        options={[
          { value: 'add', label: '+ Depositar' },
          { value: 'remove', label: '− Retirar' },
        ]}
        onChange={setMode}
      />
      <div style={{ height: 16 }} />
      <Field>
        <label>Valor (R$)</label>
        <CurrencyInput value={amount} onChange={setAmount} autoFocus />
      </Field>
      <NewBalanceBox>
        <span style={{ opacity: 0.6 }}>Novo saldo: </span>
        <Num style={{ fontWeight: 600 }}>{formatBRLShort(newCurrent)}</Num>
        <span style={{ opacity: 0.4 }}> / {formatBRLShort(goal.target)}</span>
        <span style={{ float: 'right', color: newCurrent >= goal.target ? '#4ADE80' : undefined }}>
          {((newCurrent / goal.target) * 100).toFixed(0)}%
        </span>
      </NewBalanceBox>
      <ModalActions>
        <Button $variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button
          $variant="primary"
          onClick={() => { onDeposit(delta); onClose(); }}
          disabled={amount <= 0}
        >
          <CheckIcon size={14} /> Confirmar
        </Button>
      </ModalActions>
    </Modal>
  );
}

function AddGoalModal({ onClose }: { onClose: () => void }) {
  const { addGoal } = useApp();
  const [name, setName] = useState('');
  const [target, setTarget] = useState(0);
  const [current, setCurrent] = useState(0);
  const [deadline, setDeadline] = useState('');
  const [icon, setIcon] = useState('◆');

  const handleSave = () => {
    addGoal({
      name: name.trim() || 'Nova meta',
      target: target || 1000,
      current: current || 0,
      deadline: deadline.trim() || 'Dez 2026',
      icon,
    });
    onClose();
  };

  return (
    <Modal title="Nova meta" onClose={onClose}>
      <Field>
        <label>Nome da meta</label>
        <Input
          placeholder="Ex: Reserva de emergência"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
      </Field>
      <FieldRow>
        <Field>
          <label>Valor alvo (R$)</label>
          <CurrencyInput value={target} onChange={setTarget} />
        </Field>
        <Field>
          <label>Já guardado (R$)</label>
          <CurrencyInput value={current} onChange={setCurrent} />
        </Field>
      </FieldRow>
      <Field>
        <label>Prazo</label>
        <Input
          placeholder="Ex: Dez 2026"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />
      </Field>
      <Field>
        <label>Ícone</label>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
          {GOAL_ICONS.map((ic) => (
            <IconBtn key={ic} $active={icon === ic} onClick={() => setIcon(ic)}>
              {ic}
            </IconBtn>
          ))}
        </div>
      </Field>
      <ModalActions>
        <Button $variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button $variant="primary" onClick={handleSave}>
          <CheckIcon size={14} /> Criar meta
        </Button>
      </ModalActions>
    </Modal>
  );
}

export function Metas() {
  const now = new Date();
  const { goals, updateGoal, removeGoal, addTransaction, categories } = useApp();
  const { hideBalances } = useThemeContext();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState<Partial<Goal>>({});
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [depositGoal, setDepositGoal] = useState<Goal | null>(null);
  const [completeGoal, setCompleteGoal] = useState<Goal | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const handleComplete = (g: Goal) => {
    setCompletingId(g.id);
    setTimeout(() => {
      removeGoal(g.id);
      setCompletingId(null);
    }, 750);
  };

  const handleCompleteConfirm = async (g: Goal, accountId?: string) => {
    setCompleteGoal(null);
    if (accountId) {
      const catId = categories.find((c) => c.type === 'in')?.id ?? '';
      await addTransaction({
        date: new Date().toISOString().slice(0, 10),
        description: `Meta concluída: ${g.name}`,
        categoryId: catId,
        amount: g.current,
        accountId,
      });
    }
    handleComplete(g);
  };
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  const goPrev = () => {
    if (selectedMonth === 1) { setSelectedMonth(12); setSelectedYear((y) => y - 1); }
    else setSelectedMonth((m) => m - 1);
  };
  const goNext = () => {
    if (selectedMonth === 12) { setSelectedMonth(1); setSelectedYear((y) => y + 1); }
    else setSelectedMonth((m) => m + 1);
  };

  const startEdit = (g: Goal) => {
    setEditingId(g.id);
    setEditVal({ name: g.name, target: g.target, deadline: g.deadline });
  };

  const saveEdit = (g: Goal) => {
    updateGoal({
      ...g,
      name: editVal.name ?? g.name,
      target: Number(editVal.target) || g.target,
      deadline: editVal.deadline ?? g.deadline,
    });
    setEditingId(null);
  };

  const handleDeposit = (goal: Goal, delta: number) => {
    updateGoal({ ...goal, current: Math.max(0, goal.current + delta) });
  };

  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const totalCurrent = goals.reduce((s, g) => s + g.current, 0);
  const overallPct = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0;
  const suggestedMonthly = goals
    .filter((g) => g.current < g.target)
    .reduce((s, g) => s + Math.max(0, g.target - g.current) / monthsUntilDeadline(g.deadline), 0);

  return (
    <Page>
      <PageHead>
        <div>
          <h1>Metas</h1>
          <div className="sub">Acompanhe o progresso dos seus objetivos financeiros.</div>
        </div>
        <div className="right">
          <Button $variant="primary" onClick={() => setAddModalOpen(true)}>
            <PlusIcon size={14} /> Nova meta
          </Button>
        </div>
      </PageHead>

      <Grid $cols={3}>
        <Card>
          <CardHead>
            <CardTitle>Progresso geral</CardTitle>
            <MonthNav>
              <Button $variant="ghost" $iconOnly onClick={goPrev}>
                <ChevronLeftIcon size={14} />
              </Button>
              <MonthLabel>{PT_MONTHS[selectedMonth - 1].slice(0, 3)} {selectedYear}</MonthLabel>
              <Button $variant="ghost" $iconOnly onClick={goNext}>
                <ChevronRightIcon size={14} />
              </Button>
            </MonthNav>
          </CardHead>
          <Num style={{ display: 'block', fontSize: 32, marginTop: 12, fontWeight: 500, color: 'var(--accent)' }}>
            {overallPct.toFixed(0)}%
          </Num>
          <div style={{ marginTop: 14 }}>
            <ProgressBar value={overallPct} percent size="thick" />
          </div>
          <div style={{ marginTop: 10, fontSize: 12, opacity: 0.6 }}>
            {hideBalances ? <HiddenVal>R$ 00.000</HiddenVal> : formatBRLShort(totalCurrent)} de {formatBRLShort(totalTarget)}
          </div>
        </Card>
        <Card>
          <CardTitle>Metas ativas</CardTitle>
          <Num style={{ display: 'block', fontSize: 32, marginTop: 12, fontWeight: 500 }}>
            {goals.length}
          </Num>
          <div style={{ marginTop: 14, fontSize: 12, opacity: 0.6 }}>
            {goals.filter((g) => g.current >= g.target * 0.9).length} próxima(s) de concluir
          </div>
        </Card>
        <Card>
          <CardTitle>Aporte mensal sugerido</CardTitle>
          <Num style={{ display: 'block', fontSize: 32, marginTop: 12, fontWeight: 500 }}>
            {hideBalances ? <HiddenVal>R$ 2.150</HiddenVal> : formatBRLShort(suggestedMonthly)}
          </Num>
          <div style={{ marginTop: 14, fontSize: 12, opacity: 0.6 }}>
            para atingir todas no prazo
          </div>
        </Card>
      </Grid>

      {goals.length === 0 && (
        <Card>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 24px', gap: 8, opacity: 0.45, fontSize: 13 }}>
            <span style={{ fontSize: 28 }}>🎯</span>
            <span>Nenhuma meta cadastrada ainda. Clique em "Nova meta" para começar.</span>
          </div>
        </Card>
      )}

      <Grid $cols={2}>
        {goals.map((g) => {
          const pct = Math.min(1, g.current / g.target);
          const remaining = Math.max(0, g.target - g.current);
          const isEditing = editingId === g.id;
          const status: GoalStatus = pct >= 1 ? 'complete' : pct >= 0.9 ? 'near' : 'normal';
          const accentColor = STATUS_COLOR[status] === 'transparent' ? 'var(--accent)' : STATUS_COLOR[status];
          const isCompleting = completingId === g.id;
          return (
            <GoalCard key={g.id} $status={status} $completing={isCompleting}>
              {isCompleting && <CompletionOverlay>🎉</CompletionOverlay>}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center', flex: 1, minWidth: 0 }}>
                  <GoalIcon $status={status}>{status === 'complete' ? '✓' : g.icon}</GoalIcon>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {isEditing ? (
                      <InlineEdit
                        style={{ fontSize: 16, fontWeight: 500 }}
                        value={editVal.name ?? ''}
                        onChange={(e) => setEditVal({ ...editVal, name: e.target.value })}
                        autoFocus
                      />
                    ) : (
                      <div style={{ fontSize: 16, fontWeight: 500, letterSpacing: '-0.01em' }}>
                        {g.name}
                      </div>
                    )}
                    <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>
                      até{' '}
                      {isEditing ? (
                        <InlineEdit
                          style={{ display: 'inline-block', width: 90, fontSize: 12 }}
                          value={editVal.deadline ?? ''}
                          onChange={(e) => setEditVal({ ...editVal, deadline: e.target.value })}
                        />
                      ) : (
                        g.deadline
                      )}
                    </div>
                  </div>
                </div>
                {isEditing ? (
                  <div style={{ display: 'flex', gap: 4 }}>
                    <Button $variant="ghost" $iconOnly onClick={() => saveEdit(g)}>
                      <CheckIcon size={14} />
                    </Button>
                    <Button $variant="ghost" $iconOnly onClick={() => setEditingId(null)}>
                      <CloseIcon size={14} />
                    </Button>
                    <Button
                      $variant="ghost"
                      $iconOnly
                      style={{ color: '#FB7185' }}
                      onClick={() => { removeGoal(g.id); setEditingId(null); }}
                    >
                      <TrashIcon size={14} />
                    </Button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {status !== 'normal' && (
                      <StatusBadge $status={status}>
                        {status === 'complete' ? '✓ Concluída' : '⚡ Quase lá!'}
                      </StatusBadge>
                    )}
                    <Button $variant="ghost" $iconOnly onClick={() => startEdit(g)}>
                      <EditIcon size={13} />
                    </Button>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
                <div>
                  <Num style={{ display: 'block', fontSize: 26, fontWeight: 500, letterSpacing: '-0.03em' }}>
                    {hideBalances ? <HiddenVal>R$ 00.000</HiddenVal> : formatBRLShort(g.current)}
                  </Num>
                  <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>
                    de{' '}
                    {isEditing ? (
                      <InlineEdit
                        style={{ fontFamily: 'inherit', display: 'inline-block', width: 90 }}
                        value={String(editVal.target ?? '')}
                        onChange={(e) => setEditVal({ ...editVal, target: Number(e.target.value) })}
                      />
                    ) : (
                      formatBRLShort(g.target)
                    )}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Num style={{ fontSize: 18, color: accentColor, transition: 'color 0.3s' }}>
                    {(pct * 100).toFixed(0)}%
                  </Num>
                  <div style={{ fontSize: 11, marginTop: 4, color: status !== 'normal' ? accentColor : undefined, opacity: status === 'normal' ? 0.6 : 1 }}>
                    {status === 'complete'
                      ? 'meta atingida! 🎉'
                      : status === 'near'
                        ? <>faltam {hideBalances ? <HiddenVal>R$ 0.000</HiddenVal> : formatBRLShort(remaining)}</>
                        : <>falta{' '}{hideBalances ? <HiddenVal>R$ 0.000</HiddenVal> : formatBRLShort(remaining)}</>}
                  </div>
                </div>
              </div>

              <ProgressBar value={pct} size="thick" color={STATUS_COLOR[status] === 'transparent' ? undefined : STATUS_COLOR[status]} />

              <div style={{ display: 'flex', gap: 16, marginTop: 14, fontSize: 12, opacity: 0.7 }}>
                {status !== 'complete' && (
                  <span>
                    aporte sugerido <Num>{formatBRLShort(Math.max(0, g.target - g.current) / monthsUntilDeadline(g.deadline))}/mês</Num>
                  </span>
                )}
                <span>
                  no ritmo:{' '}
                  <span style={{ color: accentColor, fontWeight: status !== 'normal' ? 600 : undefined }}>
                    {status === 'complete' ? 'concluída!' : status === 'near' ? 'quase lá!' : pct > 0.7 ? 'à frente' : 'no prazo'}
                  </span>
                </span>
              </div>

              {!isEditing && (
                <DepositRow>
                  {status === 'complete' ? (
                    <Button
                      $variant="ghost"
                      style={{ flex: 1, justifyContent: 'center', color: '#4ADE80', borderColor: '#4ADE8044' }}
                      onClick={() => setCompleteGoal(g)}
                    >
                      <CheckIcon size={13} /> Concluída · remover meta
                    </Button>
                  ) : (
                    <Button
                      $variant="primary"
                      style={{ flex: 1, justifyContent: 'center' }}
                      onClick={() => setDepositGoal(g)}
                    >
                      <PlusIcon size={13} /> Depositar / Retirar
                    </Button>
                  )}
                </DepositRow>
              )}
            </GoalCard>
          );
        })}
      </Grid>

      {addModalOpen && <AddGoalModal onClose={() => setAddModalOpen(false)} />}
      {completeGoal && (
        <CompleteGoalModal
          goal={completeGoal}
          onClose={() => setCompleteGoal(null)}
          onComplete={(accountId) => handleCompleteConfirm(completeGoal, accountId)}
        />
      )}
      {depositGoal && (
        <DepositModal
          goal={depositGoal}
          onClose={() => setDepositGoal(null)}
          onDeposit={(delta) => handleDeposit(depositGoal, delta)}
        />
      )}
    </Page>
  );
}
