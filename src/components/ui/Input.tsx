import styled from 'styled-components';
import { SearchIcon } from '@/components/icons';

export const Input = styled.input`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  height: 34px;
  padding: 0 12px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text};
  outline: none;
  transition: border-color 0.15s, background 0.15s;
  font-family: inherit;

  &::placeholder {
    color: ${({ theme }) => theme.colors.text3};
  }

  &:focus {
    border-color: ${({ theme }) => theme.accentLine};
    background: ${({ theme }) => theme.colors.bgElev};
  }
`;

export const Select = styled.select`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  height: 34px;
  padding: 0 12px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text};
  outline: none;
  transition: border-color 0.15s, background 0.15s;
  cursor: pointer;

  &:focus {
    border-color: ${({ theme }) => theme.accentLine};
  }
`;

const SearchWrap = styled.div`
  position: relative;
  display: inline-block;

  svg {
    position: absolute;
    left: 10px;
    top: 50%;
    transform: translateY(-50%);
    color: ${({ theme }) => theme.colors.text3};
    pointer-events: none;
  }

  input {
    padding-left: 32px;
    width: 240px;
  }
`;

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  width?: number;
}

export function SearchInput({ width, style, ...rest }: SearchInputProps) {
  return (
    <SearchWrap>
      <SearchIcon size={14} />
      <Input style={{ ...(width ? { width } : null), ...style }} {...rest} />
    </SearchWrap>
  );
}
