import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { Page, PageHead, Grid } from '@/components/layout/AppShell';
import {
  Button,
  Card,
  HiddenVal,
  Num,
  Segmented,
  SearchInput,
  Select,
  Table,
  TableScroll,
  CategoryTag,
} from '@/components/ui';

import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon, EditIcon, PlusIcon, TrashIcon, UploadIcon } from '@/components/icons';
import { AddTransactionModal } from '@/components/transactions/AddTransactionModal';
import { EditTransactionModal } from '@/components/transactions/EditTransactionModal';
import { ImportModal } from '@/components/transactions/ImportModal';
import { useApp } from '@/hooks/useApp';
import { useThemeContext } from '@/hooks/useThemeContext';
import { formatBRL, formatDateShort, escapeHtml } from '@/utils/format';
import type { Transaction } from '@/types';

const SummaryCard = styled(Card)`
  .ttl {
    font-size: 13px;
    color: ${({ theme }) => theme.colors.text2};
    font-weight: 500;
  }
  .big {
    font-size: 24px;
    margin-top: 8px;
    font-weight: 500;
    font-family: ${({ theme }) => theme.fonts.mono};
    letter-spacing: -0.02em;
  }
`;

const FilterBar = styled.div`
  padding: 16px 20px;
  display: flex;
  gap: 10px;
  align-items: center;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  flex-wrap: wrap;
`;

const MonthNav = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
`;

const MonthLabel = styled.span`
  font-size: 13px;
  font-weight: 500;
  min-width: 100px;
  text-align: center;
  color: ${({ theme }) => theme.colors.text2};
`;

type SortKey = 'date' | 'amount';
type TypeFilter = 'all' | 'in' | 'out';

const PT_MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export function Transacoes() {
  const { transactions, categories, getCategory, getAccount, removeTransaction } = useApp();
  const { hideBalances } = useThemeContext();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [modalOpen, setModalOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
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

  const filtered = useMemo(() => {
    const list = transactions.filter((t) => {
      const [y, m] = t.date.split('-').map(Number);
      if (y !== selectedYear || m !== selectedMonth) return false;
      if (catFilter !== 'all' && t.categoryId !== catFilter) return false;
      if (typeFilter === 'in' && t.amount < 0) return false;
      if (typeFilter === 'out' && t.amount >= 0) return false;
      if (search && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
    return list.sort((a: Transaction, b: Transaction) => {
      let cmp = 0;
      if (sortBy === 'date') cmp = a.date.localeCompare(b.date);
      else cmp = a.amount - b.amount;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [transactions, catFilter, typeFilter, search, sortBy, sortDir, selectedYear, selectedMonth]);

  const totalIn = filtered.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalOut = filtered.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0);

  const toggleSort = (k: SortKey) => {
    if (sortBy === k) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortBy(k); setSortDir('desc'); }
  };

  const handleExport = () => {
    const fmt = (n: number) => Math.abs(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const title = escapeHtml(`Transações — ${PT_MONTHS[selectedMonth - 1]} ${selectedYear}`);
    const rows = filtered.map((t) => {
      const c = getCategory(t.categoryId);
      const a = getAccount(t.accountId);
      const color = t.amount >= 0 ? '#16a34a' : '#dc2626';
      const val = `${t.amount >= 0 ? '+' : '-'} R$ ${fmt(t.amount)}`;
      return `<tr>
        <td>${escapeHtml(t.date)}</td>
        <td>${escapeHtml(t.description)}</td>
        <td>${escapeHtml(c?.name ?? '—')}</td>
        <td>${escapeHtml(a?.name ?? '—')}</td>
        <td style="text-align:right;color:${color};font-weight:500">${val}</td>
      </tr>`;
    }).join('');
    const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';">
      <title>${title}</title>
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
      <h1>${title}</h1>
      <div class="sub">Gerado em ${new Date().toLocaleDateString('pt-BR')}</div>
      <div class="summary">
        <div><div class="s-label">Entradas</div><div class="s-value" style="color:#16a34a">R$ ${fmt(totalIn)}</div></div>
        <div><div class="s-label">Saídas</div><div class="s-value" style="color:#dc2626">R$ ${fmt(totalOut)}</div></div>
        <div><div class="s-label">Saldo</div><div class="s-value">R$ ${(totalIn + totalOut).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div></div>
        <div><div class="s-label">Transações</div><div class="s-value">${filtered.length}</div></div>
      </div>
      <table><thead><tr>
        <th>Data</th><th>Descrição</th><th>Categoria</th><th>Conta</th><th style="text-align:right">Valor</th>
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
          <h1>Transações</h1>
          <div className="sub">
            {filtered.length} registros · {PT_MONTHS[selectedMonth - 1]} {selectedYear}
          </div>
        </div>
        <div className="right">
          <Button $variant="ghost" onClick={() => setImportOpen(true)}><UploadIcon size={14} /> Importar</Button>
          <Button $variant="ghost" onClick={handleExport}><DownloadIcon size={14} /> Exportar</Button>
          <Button $variant="primary" onClick={() => setModalOpen(true)}>
            <PlusIcon size={14} /> Nova transação
          </Button>
        </div>
      </PageHead>

      <Grid $cols={3}>
        <SummaryCard>
          <div className="ttl">Entradas</div>
          <div className="big" style={{ color: '#4ADE80' }}>
            {hideBalances ? <HiddenVal>R$ 24.400,00</HiddenVal> : '+ ' + formatBRL(totalIn)}
          </div>
        </SummaryCard>
        <SummaryCard>
          <div className="ttl">Saídas</div>
          <div className="big" style={{ color: '#FB7185' }}>
            {hideBalances ? <HiddenVal>R$ 11.240,40</HiddenVal> : formatBRL(totalOut)}
          </div>
        </SummaryCard>
        <SummaryCard>
          <div className="ttl">Saldo do período</div>
          <div className="big" style={{ color: (totalIn + totalOut) >= 0 ? 'var(--accent)' : '#FB7185' }}>
            {hideBalances
              ? <HiddenVal>R$ 13.159,60</HiddenVal>
              : ((totalIn + totalOut) >= 0 ? '+ ' : '') + formatBRL(totalIn + totalOut)}
          </div>
        </SummaryCard>
      </Grid>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <FilterBar>
          <SearchInput
            placeholder="Buscar descrição..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">Todas categorias</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
          <Segmented
            value={typeFilter}
            options={[
              { value: 'all', label: 'Todas' },
              { value: 'in', label: 'Entradas' },
              { value: 'out', label: 'Saídas' },
            ]}
            onChange={setTypeFilter}
          />
          <div style={{ flex: 1 }} />
          <MonthNav>
            <Button $variant="ghost" $iconOnly onClick={goPrev}>
              <ChevronLeftIcon size={14} />
            </Button>
            <MonthLabel>{PT_MONTHS[selectedMonth - 1]} {selectedYear}</MonthLabel>
            <Button $variant="ghost" $iconOnly onClick={goNext}>
              <ChevronRightIcon size={14} />
            </Button>
          </MonthNav>
        </FilterBar>

        <TableScroll>
        <Table>
          <thead>
            <tr>
              <th
                style={{ cursor: 'pointer', width: 110 }}
                onClick={() => toggleSort('date')}
              >
                Data {sortBy === 'date' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th>Descrição</th>
              <th>Categoria</th>
              <th>Conta</th>
              <th
                style={{ textAlign: 'right', cursor: 'pointer' }}
                onClick={() => toggleSort('amount')}
              >
                Valor {sortBy === 'amount' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th style={{ width: 72 }} />
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => {
              const c = getCategory(t.categoryId);
              const a = getAccount(t.accountId);
              return (
                <tr key={t.id}>
                  <td>
                    <Num style={{ opacity: 0.6 }}>{formatDateShort(t.date)}</Num>
                  </td>
                  <td style={{ fontWeight: 500 }}>{t.description}</td>
                  <td>{c && <CategoryTag $color={c.color}>{c.name}</CategoryTag>}</td>
                  <td style={{ opacity: 0.7 }}>{a?.name ?? '—'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <Num style={{ color: t.amount >= 0 ? '#4ADE80' : '#FB7185', fontWeight: 500 }}>
                      {hideBalances ? (
                        <HiddenVal>R$ 0.000,00</HiddenVal>
                      ) : (
                        (t.amount >= 0 ? '+' : '') + formatBRL(t.amount)
                      )}
                    </Num>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                      <Button $variant="ghost" $iconOnly onClick={() => setEditingTx(t)}>
                        <EditIcon size={13} />
                      </Button>
                      <Button
                        $variant="ghost"
                        $iconOnly
                        style={{ color: '#FB7185' }}
                        onClick={() => removeTransaction(t.id)}
                      >
                        <TrashIcon size={13} />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 48, opacity: 0.5 }}>
                  Nenhuma transação em {PT_MONTHS[selectedMonth - 1]} {selectedYear}.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
        </TableScroll>
      </Card>

      {modalOpen && <AddTransactionModal onClose={() => setModalOpen(false)} />}
      {editingTx && <EditTransactionModal transaction={editingTx} onClose={() => setEditingTx(null)} />}
      {importOpen && <ImportModal onClose={() => setImportOpen(false)} />}
    </Page>
  );
}
