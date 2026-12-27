import { useState } from 'react';
import styled, { css } from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { GoogleIcon } from '@/components/icons';
import { authErrorMessage } from '@/utils/authErrors';
import { formatBRL } from '@/utils/format';

const SAMPLE = { income: 9956.8, expense: 3671.78, due: 480 };
const SPENT_PCT = Math.round((SAMPLE.expense / SAMPLE.income) * 100);

const STACKED = '@media (max-width: 860px)';

// The app's green and red are too light to read as text on a light background.
const tone = {
  income: { dark: '#4ADE80', light: '#17693a' },
  expense: { dark: '#FB7185', light: '#b0243a' },
} as const;

const Page = styled.main`
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  background: ${({ theme }) => theme.colors.bg};

  ${STACKED} {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 1fr auto;
  }
`;

const Preview = styled.section`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 48px;
  padding: clamp(40px, 5vw, 72px);
  background: ${({ theme }) => theme.colors.surface};
  border-right: 1px solid ${({ theme }) => theme.colors.border};

  /* On small screens the sign-in comes first and the example follows it. */
  ${STACKED} {
    order: 1;
    padding: 24px;
    border-right: 0;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }
`;

const Headline = styled.h1`
  max-width: 13em;
  margin: 0;
  font-size: clamp(34px, 3.8vw, 54px);
  font-weight: 600;
  line-height: 1.08;
  letter-spacing: -0.035em;
  text-wrap: balance;

  ${STACKED} { display: none; }
`;

const Example = styled.div`
  width: 100%;
  max-width: 520px;

  ${STACKED} { max-width: 400px; margin: 0 auto; }
`;

const Row = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 15px;

  dt { color: ${({ theme }) => theme.colors.text2}; }
  dd {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: 17px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  ${STACKED} {
    padding: 9px 0;
    font-size: 14px;
    dd { font-size: 14px; }
  }
`;

const Amount = styled.dd<{ $tone: keyof typeof tone }>`
  color: ${({ theme, $tone }) => tone[$tone][theme.mode]};
`;

const Meter = styled.div`
  height: 6px;
  margin-bottom: 20px;
  border-radius: 3px;
  overflow: hidden;
  background: ${({ theme }) => tone.income[theme.mode]};

  &::before {
    content: '';
    display: block;
    width: ${SPENT_PCT}%;
    height: 100%;
    background: ${({ theme }) => tone.expense[theme.mode]};
    border-right: 3px solid ${({ theme }) => theme.colors.surface};
  }

  ${STACKED} { margin-bottom: 8px; }
`;

const Caption = styled.p`
  margin: 14px 0 0;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text2};
`;

const SignIn = styled.section`
  display: grid;
  place-items: center;
  padding: 40px 24px;
`;

const Form = styled.div`
  width: 100%;
  max-width: 340px;

  ${STACKED} { max-width: 400px; }
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;

  img {
    display: block;
    border-radius: 9px;
    box-shadow: 0 0 0 1px ${({ theme }) => theme.colors.borderStrong};
  }
`;

const Intro = styled.p`
  margin: 20px 0 28px;
  font-size: 15px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.text2};
`;

const button = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 48px;
  border-radius: 8px;
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.text};
    outline-offset: 3px;
  }
`;

const GoogleButton = styled.button`
  ${button}
  border: 0;
  background: ${({ theme }) => theme.colors.text};
  color: ${({ theme }) => theme.colors.bg};
  transition: opacity 0.15s;

  &:hover:not(:disabled) { opacity: 0.88; }
  &:disabled { cursor: default; opacity: 0.55; }
`;

const DemoButton = styled.button`
  ${button}
  margin-top: 10px;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background: transparent;
  color: ${({ theme }) => theme.colors.text};

  &:hover { background: ${({ theme }) => theme.colors.hover}; }
`;

const ErrorNote = styled.p`
  margin: 0 0 14px;
  font-size: 14px;
  line-height: 1.45;
  color: ${({ theme }) => tone.expense[theme.mode]};
`;

const Hint = styled.p`
  margin: 14px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.text2};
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
      <Preview>
        <Headline>Saiba quanto entrou, quanto saiu e o que vence.</Headline>
        <Example>
          <Meter role="img" aria-label={`As despesas do exemplo somam ${SPENT_PCT}% das receitas`} />
          <dl style={{ margin: 0 }}>
            <Row>
              <dt>Entrou</dt>
              <Amount $tone="income">+ {formatBRL(SAMPLE.income)}</Amount>
            </Row>
            <Row>
              <dt>Saiu</dt>
              <Amount $tone="expense">− {formatBRL(SAMPLE.expense)}</Amount>
            </Row>
            <Row>
              <dt>Vence dia 2: coworking</dt>
              <dd>{formatBRL(SAMPLE.due)}</dd>
            </Row>
          </dl>
          <Caption>Exemplo com dados fictícios</Caption>
        </Example>
      </Preview>

      <SignIn>
        <Form>
          <Brand>
            <img src="/favicon.svg" alt="" width={36} height={36} />
            OrganizaCash
          </Brand>
          <Intro>Controle financeiro para quem trabalha por conta própria.</Intro>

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
        </Form>
      </SignIn>
    </Page>
  );
}
