import { TokenConfirmationView } from '../../components/TokenConfirmationView';
import { authService } from '../../services/authService';

export function ConfirmPasswordChangePage() {
  return (
    <TokenConfirmationView
      title="Confirmação de Alteração de Senha"
      loadingText="Confirmando alteração de senha..."
      successMessage="Sua senha foi alterada com sucesso! Por segurança, sessões anteriores foram encerradas."
      missingTokenMessage="Token de confirmação de alteração de senha ausente ou inválido."
      onConfirm={authService.confirmPasswordChange}
      primaryAction={{ to: '/login', label: 'Entrar novamente' }}
    />
  );
}
