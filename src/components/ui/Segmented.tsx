import styled from 'styled-components';

const Wrap = styled.div`
  display: inline-flex;
  background: ${({ theme }) => theme.colors.surface2};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 3px;
  gap: 2px;
`;

const SegButton = styled.button<{ $active: boolean }>`
  padding: 5px 12px;
  border-radius: 5px;
  font-size: 12px;
  color: ${({ theme, $active }) =>
    $active ? theme.colors.text : theme.colors.text3};
  font-weight: 500;
  transition: all 0.15s;
  background: ${({ theme, $active }) =>
    $active ? theme.colors.surface : 'transparent'};
  box-shadow: ${({ $active }) =>
    $active ? '0 1px 2px rgba(0,0,0,0.15)' : 'none'};

  &:hover {
    color: ${({ theme, $active }) =>
      $active ? theme.colors.text : theme.colors.text2};
  }
`;

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  fullWidth?: boolean;
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  fullWidth,
}: Props<T>) {
  return (
    <Wrap style={fullWidth ? { display: 'flex', width: '100%' } : undefined}>
      {options.map((o) => (
        <SegButton
          key={o.value}
          $active={value === o.value}
          onClick={() => onChange(o.value)}
          style={fullWidth ? { flex: 1 } : undefined}
        >
          {o.label}
        </SegButton>
      ))}
    </Wrap>
  );
}
