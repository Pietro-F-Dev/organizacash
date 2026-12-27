import { useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { GoogleIcon } from '@/components/icons';
import { authErrorMessage } from '@/utils/authErrors';

// The statement is paper in both themes; only the desk behind it changes.
const paper = {
  sheet: '#f3f1ea',
  ink: '#1b1b1d',
  inkSoft: '#55534c',
  rule: '#8b887e',
  positive: '#17693a',
  negative: '#a3271f',
} as const;

const SAMPLE = [
  { label: 'Consultoria mensal', amount: 3200 },
  { label: 'Site institucional', amount: 2450 },
  { label: 'Coworking', amount: -480 },
  { label: 'Imposto (DAS)', amount: -533.4 },
];
const SAMPLE_BALANCE = SAMPLE.reduce((sum, row) => sum + row.amount, 0);

function signed(value: number): string {
  const digits = Math.abs(value).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
  return `${value < 0 ? '−' : '+'} ${digits}`;
}

// Torn bottom edge, drawn as one shape. A repeating mask leaves a stray line
// at zoom levels where the sheet's height is not a whole number of pixels.
const TEETH = 25;
const TOOTH_HEIGHT = 8;
const tornEdge = [
  '0 0',
  ...Array.from({ length: TEETH }, (_, i) => `${(i * 100) / TEETH}% 1px, ${((i + 0.5) * 100) / TEETH}% 100%`),
  '100% 1px',
  '100% 0',
].join(', ');

const print = keyframes`
  from { clip-path: inset(0 0 100% 0); }
  to   { clip-path: inset(0 0 -${TOOTH_HEIGHT}px 0); }
`;

const Page = styled.main`
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 32px 16px;
  background: ${({ theme }) => (theme.mode === 'dark' ? theme.colors.bg : theme.colors.borderStrong)};
`;

// The shadow sits on a wrapper so that it follows the torn edge too.
const Lift = styled.div`
  width: 100%;
  max-width: 400px;
  filter: drop-shadow(0 18px 28px rgba(0, 0, 0, ${({ theme }) => (theme.mode === 'dark' ? 0.55 : 0.16)}));
`;

const Sheet = styled.div`
  position: relative;
  background: ${paper.sheet};
  color: ${paper.ink};
  padding: 32px 32px 40px;
  animation: ${print} 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);

  /* Overlaps the sheet by 1px so no seam shows between them. */
  &::after {
    content: '';
    position: absolute;
    top: calc(100% - 1px);
    left: 0;
    right: 0;
    height: ${TOOTH_HEIGHT + 1}px;
    background: ${paper.sheet};
    clip-path: polygon(${tornEdge});
  }

  @media (max-width: 400px) {
    padding: 28px 22px 36px;
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 600;

  img { display: block; border-radius: 7px; }
`;

const Title = styled.h1`
  font-size: 26px;
  font-weight: 600;
  line-height: 1.18;
  letter-spacing: -0.025em;
  margin: 26px 0 24px;
  text-wrap: balance;
`;

const Caption = styled.p`
  font-size: 12px;
  color: ${paper.inkSoft};
  margin: 0 0 8px;
`;

const Statement = styled.dl`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  margin: 0 0 26px;
  padding: 8px 0;
  border-top: 1px dashed ${paper.rule};
  border-bottom: 1px dashed ${paper.rule};
`;

const Row = styled.div<{ $total?: boolean }>`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 0;

  dt, dd { margin: 0; }
  dd { white-space: nowrap; }

  ${({ $total }) => $total && css`
    margin-top: 6px;
    padding-top: 12px;
    border-top: 1px solid ${paper.ink};
    font-weight: 600;
  `}
`;

const focusRing = css`
  &:focus-visible {
    outline: 2px solid ${paper.ink};
    outline-offset: 3px;
  }
`;

const GoogleButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 48px;
  border: 0;
  border-radius: 8px;
  background: ${paper.ink};
  color: ${paper.sheet};
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s;
  ${focusRing}

  &:hover:not(:disabled) { background: #38383c; }
  &:disabled { cursor: default; opacity: 0.6; }
`;

const DemoButton = styled.button`
  width: 100%;
  min-height: 48px;
  margin-top: 10px;
  border: 1px solid ${paper.ink};
  border-radius: 8px;
  background: transparent;
  color: ${paper.ink};
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  ${focusRing}

  &:hover { background: rgba(27, 27, 29, 0.07); }
`;

const ErrorNote = styled.p`
  margin: 0 0 14px;
  font-size: 13px;
  line-height: 1.45;
  color: ${paper.negative};
`;

const Hint = styled.p`
  margin: 14px 0 0;
  font-size: 12px;
  line-height: 1.5;
  color: ${paper.inkSoft};
`;

export function Login() {
  const { signIn, signInDemo, isFirebaseConfigured, loading } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const handleGoogle = async () => {
    setError(null);
    setSigningIn(true);
    try {
      await signIn();
      navigate('/', { replace: true });
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setSigningIn(false);
    }
  };

  const handleDemo = () => {
    signInDemo();
    navigate('/', { replace: true });
  };

  return (
    <Page>
      <Lift>
        <Sheet>
          <Brand>
            <img src="/favicon.svg" alt="" width={28} height={28} />
            OrganizaCash
          </Brand>

          <Title>Suas contas de autônomo, em ordem.</Title>

          <Caption id="sample-caption">Exemplo de um mês, em reais</Caption>
          <Statement aria-labelledby="sample-caption">
            {SAMPLE.map((row) => (
              <Row key={row.label}>
                <dt>{row.label}</dt>
                <dd style={{ color: row.amount < 0 ? paper.negative : paper.positive }}>{signed(row.amount)}</dd>
              </Row>
            ))}
            <Row $total>
              <dt>Saldo</dt>
              <dd>{signed(SAMPLE_BALANCE)}</dd>
            </Row>
          </Statement>

          {error && <ErrorNote role="alert">{error}</ErrorNote>}

          <GoogleButton
            type="button"
            onClick={() => void handleGoogle()}
            disabled={loading || signingIn || !isFirebaseConfigured}
            aria-busy={signingIn}
          >
            <GoogleIcon size={18} />
            {signingIn ? 'Aguardando o Google…' : 'Entrar com Google'}
          </GoogleButton>

          {!isFirebaseConfigured && (
            <>
              <DemoButton type="button" onClick={handleDemo}>
                Entrar com conta demo
              </DemoButton>
              <Hint>
                Firebase não configurado. Preencha o <code>.env</code> com suas credenciais para habilitar o login com
                Google.
              </Hint>
            </>
          )}
        </Sheet>
      </Lift>
    </Page>
  );
}
