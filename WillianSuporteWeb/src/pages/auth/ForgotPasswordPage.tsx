import { EmailOnlyAuthPage } from '../../components/EmailOnlyAuthPage';
import { authService } from '../../services/authService';

export function ForgotPasswordPage() {
  return (
    <EmailOnlyAuthPage
      title="Esqueci Minha Senha"
      subtitle="Informe seu e-mail cadastrado para receber o link de redefinição"
      submitLabel="Enviar link de recuperação"
      submittingLabel="Enviando..."
      onSubmitEmail={authService.forgotPassword}
    />
  );
}
