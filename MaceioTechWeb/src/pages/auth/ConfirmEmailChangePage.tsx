import { TokenConfirmationView } from '../../components/TokenConfirmationView';
import { authService } from '../../services/authService';

export function ConfirmEmailChangePage() {
  return (
    <TokenConfirmationView
      title="Confirmação de Alteração de E-mail"
      loadingText="Confirmando alteração de e-mail..."
      successMessage="Seu novo e-mail foi confirmado com sucesso!"
      missingTokenMessage="Token de confirmação de alteração de e-mail ausente ou inválido."
      onConfirm={authService.confirmEmailChange}
      primaryAction={{ to: '/perfil', label: 'Ir para Meu Perfil' }}
    />
  );
}
