import { useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui';
import { GoogleIcon } from '@/components/icons';

const Page = styled.div`
  min-height: 100vh;
  display: grid;
  place-items: center;
  background:
    radial-gradient(80% 60% at 50% 0%, ${({ theme }) => theme.accentSoft}, transparent 70%),
    ${({ theme }) => theme.colors.bg};
`;

const Panel = styled.div`
  width: 380px;
  max-width: 92vw;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 16px;
  padding: 40px 32px;
  text-align: center;
`;

const Logo = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.text};
  color: ${({ theme }) => theme.colors.bg};
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 24px;
  letter-spacing: -0.04em;
  margin: 0 auto 22px;
`;

const Title = styled.h1`
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 8px;
  letter-spacing: -0.02em;
`;

const Sub = styled.p`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text3};
  margin: 0 0 28px;
  line-height: 1.5;
`;

const GoogleBtn = styled(Button)`
  width: 100%;
  height: 44px;
  background: ${({ theme }) => theme.colors.bgElev};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  font-weight: 500;

  &:hover {
    background: ${({ theme }) => theme.colors.surface2};
    border-color: ${({ theme }) => theme.colors.borderStrong};
  }
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 22px 0;
  color: ${({ theme }) => theme.colors.text3};
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;

  &::before, &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${({ theme }) => theme.colors.border};
  }
`;

const ErrorBox = styled.div`
  background: ${({ theme }) => theme.negativeSoft};
  color: ${({ theme }) => theme.negative};
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 12px;
  margin-bottom: 16px;
  text-align: left;
`;

const Hint = styled.p`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.text4};
  margin-top: 24px;
  line-height: 1.5;
`;

export function Login() {
  const { signIn, signInDemo, isFirebaseConfigured, loading } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const handleGoogle = async () => {
    setError(null);
    try {
      await signIn();
      navigate('/', { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao entrar.');
    }
  };

  const handleDemo = () => {
    signInDemo();
    navigate('/', { replace: true });
  };

  return (
    <Page>
      <Panel>
        <Logo>O</Logo>
        <Title>Bem-vindo ao OrganizaCash</Title>
        <Sub>
          Controle financeiro pensado para quem trabalha por conta própria.
          Entre para acessar seu painel.
        </Sub>

        {error && <ErrorBox>{error}</ErrorBox>}

        <GoogleBtn onClick={() => void handleGoogle()} disabled={loading || !isFirebaseConfigured}>
          <GoogleIcon size={18} />
          Entrar com Google
        </GoogleBtn>

        {!isFirebaseConfigured && (
          <>
            <Divider>ou</Divider>
            <Button $variant="primary" style={{ width: '100%', height: 44 }} onClick={handleDemo}>
              Entrar com conta demo
            </Button>
            <Hint>
              Firebase não configurado. Preencha o <code>.env</code> com suas
              credenciais para habilitar login com Google.
            </Hint>
          </>
        )}
      </Panel>
    </Page>
  );
}
