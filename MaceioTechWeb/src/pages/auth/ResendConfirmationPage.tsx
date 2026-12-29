import { EmailOnlyAuthPage } from '../../components/EmailOnlyAuthPage';
import { authService } from '../../services/authService';

export function ResendConfirmationPage() {
  return (
    <EmailOnlyAuthPage
      title="Reenviar Confirmação"
      subtitle="Informe seu e-mail para receber um novo link de confirmação"
      submitLabel="Reenviar link"
      submittingLabel="Enviando..."
      onSubmitEmail={authService.resendEmailConfirmation}
    />
  );
}
