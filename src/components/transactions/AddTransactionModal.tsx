import { useEffect, useState } from 'react';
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
import { toISODate } from '@/utils/format';
import type { TransactionType } from '@/types';

interface Props {
  onClose: () => void;
}

export function AddTransactionModal({ onClose }: Props) {
  const { categories, accounts, addTransaction } = useApp();
  const [type, setType] = useState<TransactionType>('out');
  const [description, setDescription] = useState('');
  const [value, setValue] = useState(0);
  const [categoryId, setCategoryId] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [date, setDate] = useState(toISODate(new Date()));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredCats = categories.filter((c) => c.type === type);

  useEffect(() => {
    setCategoryId(filteredCats[0]?.id ?? '');
  }, [type]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      await addTransaction({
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
    <Modal title="Nova transação" onClose={onClose}>
      <Segmented
        fullWidth
        value={type}
        options={[
          { value: 'out', label: '↓ Saída' },
          { value: 'in', label: '↑ Entrada' },
        ]}
        onChange={setType}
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
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field>
          <label>Conta</label>
          <Select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
        </Field>
      </FieldRow>
      {error && (
        <div style={{ fontSize: 12, color: '#FB7185', marginTop: 4 }}>{error}</div>
      )}
      <ModalActions>
        <Button $variant="ghost" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button $variant="primary" onClick={handleSave} disabled={saving}>
          <CheckIcon size={14} />
          {saving ? 'Salvando...' : 'Salvar'}
        </Button>
      </ModalActions>
    </Modal>
  );
}
