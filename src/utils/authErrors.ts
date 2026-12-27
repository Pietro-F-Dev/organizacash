const MESSAGES: Record<string, string> = {
  'auth/popup-closed-by-user': 'A janela do Google foi fechada antes de concluir. Tente de novo.',
  'auth/cancelled-popup-request': 'Já havia uma janela do Google aberta. Tente de novo.',
  'auth/popup-blocked': 'O navegador bloqueou a janela do Google. Libere os pop-ups deste site e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com o Google. Verifique sua internet e tente de novo.',
  'auth/too-many-requests': 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.',
  'auth/user-disabled': 'Esta conta foi desativada.',
  'auth/unauthorized-domain': 'O login com Google não está liberado para este endereço.',
};

/** Turns a Firebase sign-in error into a message the user can act on. */
export function authErrorMessage(error: unknown): string {
  const code = (error as { code?: unknown } | null)?.code;
  return (typeof code === 'string' && MESSAGES[code]) || 'Não foi possível entrar. Tente de novo em instantes.';
}
