import { useCallback, useRef, useState } from 'react';
import styled from 'styled-components';
import { Modal, ModalActions, Field, Select, Button, Table, TableScroll, Num } from '@/components/ui';
import { CheckIcon, UploadIcon } from '@/components/icons';
import { useApp } from '@/hooks/useApp';
import { formatBRL } from '@/utils/format';

interface Row {
  date: string;
  description: string;
  amount: number;
  raw: string[];
}

const DropZone = styled.label<{ $drag: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 2px dashed ${({ theme, $drag }) => $drag ? theme.accent : theme.colors.border};
  border-radius: 10px;
  padding: 32px 20px;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
  background: ${({ theme, $drag }) => $drag ? theme.accentLine + '11' : 'transparent'};
  color: ${({ theme }) => theme.colors.text3};
  font-size: 13px;
  text-align: center;

  &:hover {
    border-color: ${({ theme }) => theme.accentLine};
  }
`;

const PreviewWrap = styled.div`
  max-height: 220px;
  overflow-y: auto;
`;

const StatusRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.text3};
  margin-top: 8px;
`;

const ErrorMsg = styled.div`
  font-size: 12px;
  color: #FB7185;
  margin-top: 6px;
`;

const FORMULA_RE = /^[=+\-@|]/;

function parseCsv(text: string): string[][] {
  const sep = text.includes(';') ? ';' : ',';
  return text
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) =>
      l.split(sep).map((c) => {
        const val = c.trim().replace(/^"|"$/g, '');
        return FORMULA_RE.test(val) ? `'${val}` : val;
      }),
    );
}

const MAX_AMOUNT = 1_000_000_000;

function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/R\$\s?/g, '').replace(/\./g, '').replace(',', '.').trim();
  const n = parseFloat(cleaned);
  if (!isFinite(n) || Math.abs(n) > MAX_AMOUNT) return null;
  return isNaN(n) ? null : n;
}

const MIN_YEAR = 2000;
const MAX_YEAR = new Date().getFullYear() + 1;

function parseDate(raw: string): string | null {
  // DD/MM/YYYY
  const m1 = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m1) {
    const y = parseInt(m1[3], 10);
    if (y < MIN_YEAR || y > MAX_YEAR) return null;
    return `${m1[3]}-${m1[2].padStart(2, '0')}-${m1[1].padStart(2, '0')}`;
  }
  // YYYY-MM-DD
  const m2 = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m2) {
    const y = parseInt(m2[1], 10);
    if (y < MIN_YEAR || y > MAX_YEAR) return null;
    return raw;
  }
  return null;
}

interface Props {
  onClose: () => void;
}

export function ImportModal({ onClose }: Props) {
  const { categories, accounts, addTransaction } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [colDate, setColDate] = useState(0);
  const [colDesc, setColDesc] = useState(1);
  const [colAmt, setColAmt] = useState(2);
  const [categoryId, setCategoryId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);
  const [done, setDone] = useState(false);

  const handleFile = useCallback((file: File) => {
    if (!file.name.endsWith('.csv') && file.type !== 'text/csv') {
      setError('Arquivo inválido. Por favor envie um arquivo .csv');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = parseCsv(text);
      if (lines.length < 2) { setError('CSV vazio ou inválido.'); return; }

      const hasHeader = isNaN(parseAmount(lines[0][2] ?? '') ?? NaN);
      const head = hasHeader ? lines[0] : lines[0].map((_, i) => `Coluna ${i + 1}`);
      const dataLines = hasHeader ? lines.slice(1) : lines;

      setHeaders(head);
      setColDate(0); setColDesc(1); setColAmt(2);
      setError('');
      setDone(false);

      const parsed = dataLines
        .map((r) => {
          const dateStr = parseDate(r[0] ?? '');
          const amt = parseAmount(r[2] ?? r[1] ?? '');
          return { date: dateStr ?? r[0], description: r[1] ?? '', amount: amt ?? 0, raw: r };
        })
        .filter((r) => r.date && r.description);

      setRows(parsed);
      setCategoryId(categories[0]?.id ?? '');
      setAccountId(accounts[0]?.id ?? '');
    };
    reader.readAsText(file, 'UTF-8');
  }, [categories, accounts]);

  const rebuildRows = useCallback((lines: string[][], dIdx: number, descIdx: number, amtIdx: number) => {
    const parsed = lines.map((r) => {
      const dateStr = parseDate(r[dIdx] ?? '');
      const amt = parseAmount(r[amtIdx] ?? '');
      return { date: dateStr ?? r[dIdx] ?? '', description: r[descIdx] ?? '', amount: amt ?? 0, raw: r };
    }).filter((r) => r.date && r.description);
    setRows(parsed);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDrag(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const validRows = rows.filter((r) => parseDate(r.date) && r.description && r.amount !== 0);

  async function handleImport() {
    if (!validRows.length || !categoryId || !accountId) return;
    setImporting(true);
    for (const r of validRows) {
      await addTransaction({
        date: parseDate(r.date)!,
        description: r.description,
        amount: r.amount,
        categoryId,
        accountId,
      });
    }
    setImporting(false);
    setDone(true);
  }

  return (
    <Modal title="Importar extrato (CSV)" onClose={onClose}>
      {!rows.length ? (
        <>
          <DropZone
            $drag={drag}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
          >
            <UploadIcon size={24} />
            <div><strong>Arraste o arquivo aqui</strong> ou clique para selecionar</div>
            <div style={{ fontSize: 11, opacity: 0.6 }}>CSV com colunas: data, descrição, valor</div>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              style={{ display: 'none' }}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />
          </DropZone>
          {error && <ErrorMsg>{error}</ErrorMsg>}
          <div style={{ marginTop: 14, fontSize: 12, opacity: 0.6, lineHeight: 1.6 }}>
            <strong>Formatos aceitos:</strong> CSV separado por vírgula ou ponto-e-vírgula.<br />
            <strong>Data:</strong> DD/MM/AAAA ou AAAA-MM-DD.<br />
            <strong>Valor:</strong> positivo = entrada, negativo = saída.
          </div>
        </>
      ) : done ? (
        <div style={{ textAlign: 'center', padding: '32px 0' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
          <div style={{ fontWeight: 600, fontSize: 16 }}>{validRows.length} transações importadas</div>
          <div style={{ fontSize: 13, opacity: 0.6, marginTop: 6 }}>As transações já aparecem na lista.</div>
          <Button $variant="primary" style={{ marginTop: 20 }} onClick={onClose}>Fechar</Button>
        </div>
      ) : (
        <>
          {headers.length > 0 && (
            <>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                <Field style={{ flex: 1, marginBottom: 0 }}>
                  <label>Coluna data</label>
                  <Select value={colDate} onChange={(e) => { const v = parseInt(e.target.value); setColDate(v); rebuildRows(rows.map(r => r.raw), v, colDesc, colAmt); }}>
                    {headers.map((h, i) => <option key={i} value={i}>{h || `Col ${i+1}`}</option>)}
                  </Select>
                </Field>
                <Field style={{ flex: 1, marginBottom: 0 }}>
                  <label>Coluna descrição</label>
                  <Select value={colDesc} onChange={(e) => { const v = parseInt(e.target.value); setColDesc(v); rebuildRows(rows.map(r => r.raw), colDate, v, colAmt); }}>
                    {headers.map((h, i) => <option key={i} value={i}>{h || `Col ${i+1}`}</option>)}
                  </Select>
                </Field>
                <Field style={{ flex: 1, marginBottom: 0 }}>
                  <label>Coluna valor</label>
                  <Select value={colAmt} onChange={(e) => { const v = parseInt(e.target.value); setColAmt(v); rebuildRows(rows.map(r => r.raw), colDate, colDesc, v); }}>
                    {headers.map((h, i) => <option key={i} value={i}>{h || `Col ${i+1}`}</option>)}
                  </Select>
                </Field>
              </div>
            </>
          )}

          <PreviewWrap>
            <TableScroll>
            <Table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Descrição</th>
                  <th style={{ textAlign: 'right' }}>Valor</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 30).map((r, i) => (
                  <tr key={i} style={{ opacity: parseDate(r.date) && r.amount !== 0 ? 1 : 0.4 }}>
                    <td style={{ fontSize: 12 }}>{r.date}</td>
                    <td style={{ fontWeight: 500, fontSize: 12 }}>{r.description}</td>
                    <td style={{ textAlign: 'right' }}>
                      <Num style={{ color: r.amount >= 0 ? '#4ADE80' : '#FB7185', fontSize: 12 }}>
                        {r.amount >= 0 ? '+' : ''}{formatBRL(r.amount)}
                      </Num>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            </TableScroll>
          </PreviewWrap>

          <StatusRow>
            <span>{validRows.length} de {rows.length} linhas válidas{rows.length > 30 ? ` (mostrando 30)` : ''}</span>
            <span
              style={{ cursor: 'pointer', color: 'var(--accent)' }}
              onClick={() => { setRows([]); setHeaders([]); setError(''); }}
            >
              Trocar arquivo
            </span>
          </StatusRow>

          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            <Field style={{ flex: 1, marginBottom: 0 }}>
              <label>Categoria padrão</label>
              <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            <Field style={{ flex: 1, marginBottom: 0 }}>
              <label>Conta padrão</label>
              <Select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
                {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </Select>
            </Field>
          </div>
          {error && <ErrorMsg>{error}</ErrorMsg>}

          <ModalActions>
            <Button $variant="ghost" onClick={onClose}>Cancelar</Button>
            <Button
              $variant="primary"
              onClick={handleImport}
              disabled={importing || validRows.length === 0}
            >
              <CheckIcon size={14} />
              {importing ? 'Importando...' : `Importar ${validRows.length} transações`}
            </Button>
          </ModalActions>
        </>
      )}
    </Modal>
  );
}
