import styled from 'styled-components';
import { Input } from './Input';

const Wrap = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const Prefix = styled.span`
  position: absolute;
  left: 12px;
  font-size: 12px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text3};
  pointer-events: none;
  font-family: ${({ theme }) => theme.fonts.mono};
`;

const StyledInput = styled(Input)`
  padding-left: 36px;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 15px;
  letter-spacing: -0.01em;
  width: 100%;
`;

interface Props {
  value: number;
  onChange: (value: number) => void;
  autoFocus?: boolean;
}

function formatCents(cents: number): string {
  if (cents === 0) return '';
  return (cents / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function CurrencyInput({ value, onChange, autoFocus }: Props) {
  const cents = Math.round(value * 100);
  const displayed = formatCents(cents);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '');
    const newCents = parseInt(digits || '0', 10);
    onChange(newCents / 100);
  };

  return (
    <Wrap>
      <Prefix>R$</Prefix>
      <StyledInput
        type="text"
        inputMode="numeric"
        placeholder="0,00"
        value={displayed}
        onChange={handleChange}
        autoFocus={autoFocus}
      />
    </Wrap>
  );
}
