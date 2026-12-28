import { TokenConfirmationView } from '../../components/TokenConfirmationView';
import { authService } from '../../services/authService';

export function ConfirmEmailPage() {
  return (
    <TokenConfirmationView
      title="Confirmação de E-mail"
      loadingText="Confirmando seu e-mail..."
      successMessage="Seu e-mail foi confirmado com sucesso! Você já pode fazer login."
      missingTokenMessage="Token de confirmação ausente ou inválido."
      onConfirm={authService.confirmEmail}
      primaryAction={{ to: '/login', label: 'Ir para o Login' }}
      errorAction={{ to: '/reenviar-confirmacao', label: 'Reenviar confirmação' }}
    />
  );
}
