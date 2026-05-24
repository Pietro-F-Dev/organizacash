import { useState } from 'react';
import {
  Button,
  CurrencyInput,
  Field,
  FieldRow,
  Input,
  Modal,
  ModalActions,
  Segmented,
  Select,
} from '@/components/ui';
import { CheckIcon } from '@/components/icons';
import { useApp } from '@/hooks/useApp';
import type { Transaction, TransactionType } from '@/types';

interface Props {
  transaction: Transaction;
  onClose: () => void;
}

export function EditTransactionModal({ transaction, onClose }: Props) {
  const { categories, accounts, updateTransaction } = useApp();

  const initialType: TransactionType = transaction.amount >= 0 ? 'in' : 'out';
  const [type, setType] = useState<TransactionType>(initialType);
  const [description, setDescription] = useState(transaction.description);
  const [value, setValue] = useState(Math.abs(transaction.amount));
  const [categoryId, setCategoryId] = useState(transaction.categoryId);
  const [accountId, setAccountId] = useState(transaction.accountId ?? accounts[0]?.id ?? '');
  const [date, setDate] = useState(transaction.date);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredCats = categories.filter((c) => c.type === type);

  const handleTypeChange = (t: TransactionType) => {
    setType(t);
    const first = categories.find((c) => c.type === t);
    if (first) setCategoryId(first.id);
  };

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      await updateTransaction({
        id: transaction.id,
        date,
        description: description || (type === 'in' ? 'Receita' : 'Despesa'),
        categoryId,
        amount: type === 'in' ? Math.abs(value) : -Math.abs(value),
        accountId,
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao salvar transação.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Editar transação" onClose={onClose}>
      <Segmented
        fullWidth
        value={type}
        options={[
          { value: 'out', label: '↓ Saída' },
          { value: 'in', label: '↑ Entrada' },
        ]}
        onChange={handleTypeChange}
      />
      <div style={{ height: 18 }} />
      <Field>
        <label>Descrição</label>
        <Input
          placeholder="Ex: Pagamento — Cliente XYZ"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          autoFocus
        />
      </Field>
      <FieldRow>
        <Field>
          <label>Valor (R$)</label>
          <CurrencyInput value={value} onChange={setValue} />
        </Field>
        <Field>
          <label>Data</label>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
      </FieldRow>
      <FieldRow>
        <Field>
          <label>Categoria</label>
          <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {filteredCats.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </Field>
        <Field>
          <label>Conta</label>
          <Select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </Select>
        </Field>
      </FieldRow>
      {error && (
        <div style={{ fontSize: 12, color: '#FB7185', marginTop: 4 }}>{error}</div>
      )}
      <ModalActions>
        <Button $variant="ghost" onClick={onClose} disabled={saving}>Cancelar</Button>
        <Button $variant="primary" onClick={handleSave} disabled={saving}>
          <CheckIcon size={14} />
          {saving ? 'Salvando...' : 'Salvar'}
        </Button>
      </ModalActions>
    </Modal>
  );
}
