import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { AppProvider } from '@/contexts/AppContext';
import { GlobalStyle } from '@/styles/GlobalStyle';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import { Transacoes } from '@/pages/Transacoes';
import { Relatorios } from '@/pages/Relatorios';
import { Metas } from '@/pages/Metas';
import { Orcamentos } from '@/pages/Orcamentos';
import { Investimentos } from '@/pages/Investimentos';
import { Agenda } from '@/pages/Agenda';
import { Settings } from '@/pages/Settings';

export function App() {
  return (
    <ThemeProvider>
      <GlobalStyle />
      <AuthProvider>
        <AppProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/transacoes" element={<Transacoes />} />
                        <Route path="/relatorios" element={<Relatorios />} />
                        <Route path="/metas" element={<Metas />} />
                        <Route path="/orcamentos" element={<Orcamentos />} />
                        <Route path="/investimentos" element={<Investimentos />} />
                        <Route path="/agenda" element={<Agenda />} />
                        <Route path="/settings" element={<Settings />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                      </Routes>
                    </AppShell>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AppProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
