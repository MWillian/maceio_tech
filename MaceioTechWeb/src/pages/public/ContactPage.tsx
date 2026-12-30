import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { SeoHead } from '../../components/SeoHead';
import { COMPANY_INFO } from '../../constants/companyInfo';
import { contactService, type ContactPayload } from '../../services/contactService';
import { extractErrorMessages } from '../../services/authService';

const INPUT_CLASS =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none';

export function ContactPage() {
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactPayload>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (data: ContactPayload) => {
    setServerErrors([]);
    setSuccessMessage(null);
    try {
      const response = await contactService.send(data);
      setSuccessMessage(
        response?.message ?? 'Mensagem enviada com sucesso. Em breve entraremos em contato.',
      );
      reset();
    } catch (error) {
      setServerErrors(extractErrorMessages(error));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SeoHead
        title="Contato — MaceioTech"
        description="Entre em contato com a MaceioTech para suporte e manutenção em informática em Maceió-AL."
        path="/contato"
      />
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Contato</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Tire dúvidas sobre serviços, prazos ou atendimentos em {COMPANY_INFO.city}-
          {COMPANY_INFO.state}.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2"
        >
          <ApiErrorAlert messages={serverErrors} />

          {successMessage && (
            <div
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              {successMessage}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700">
                Nome completo
              </label>
              <input
                id="contact-name"
                type="text"
                className={INPUT_CLASS}
                {...register('name', {
                  required: 'Informe seu nome.',
                  minLength: { value: 2, message: 'O nome deve ter pelo menos 2 caracteres.' },
                })}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700">
                E-mail
              </label>
              <input
                id="contact-email"
                type="email"
                className={INPUT_CLASS}
                {...register('email', {
                  required: 'Informe seu e-mail.',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Informe um e-mail válido.',
                  },
                })}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-phone" className="block text-sm font-medium text-slate-700">
                Telefone (opcional)
              </label>
              <input
                id="contact-phone"
                type="tel"
                placeholder="(82) 99999-9999"
                className={INPUT_CLASS}
                {...register('phone')}
              />
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-700">
                Assunto / Equipamento
              </label>
              <input
                id="contact-subject"
                type="text"
                placeholder="Ex.: Notebook não liga"
                className={INPUT_CLASS}
                {...register('subject', {
                  required: 'Informe o assunto ou equipamento.',
                  minLength: { value: 3, message: 'O assunto deve ter pelo menos 3 caracteres.' },
                })}
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700">
              Mensagem
            </label>
            <textarea
              id="contact-message"
              rows={5}
              placeholder="Descreva sua dúvida ou solicitação..."
              className={INPUT_CLASS}
              {...register('message', {
                required: 'Escreva sua mensagem.',
                minLength: { value: 10, message: 'A mensagem deve ter pelo menos 10 caracteres.' },
              })}
            />
            {errors.message && (
              <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? 'Enviando...' : 'Enviar Mensagem'}
            </button>
          </div>
        </form>

        <aside className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Informações de Atendimento</h2>

          <div className="space-y-4 text-sm text-slate-600">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div>
                <p className="font-medium text-slate-900">Endereço / Área</p>
                <p className="mt-0.5 text-xs leading-relaxed">{COMPANY_INFO.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div>
                <p className="font-medium text-slate-900">Horário de Atendimento</p>
                <p className="mt-0.5 text-xs leading-relaxed">{COMPANY_INFO.businessHours}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div>
                <p className="font-medium text-slate-900">Telefone</p>
                <p className="mt-0.5 text-xs">{COMPANY_INFO.phone}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div>
                <p className="font-medium text-slate-900">E-mail de Suporte</p>
                <p className="mt-0.5 text-xs">{COMPANY_INFO.supportEmail}</p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 text-xs text-slate-500">
            <p className="font-medium text-slate-700">{COMPANY_INFO.responsibleName}</p>
            <ul className="mt-1 space-y-0.5 leading-relaxed">
              {COMPANY_INFO.responsibleEducation.map((edu) => (
                <li key={edu}>{edu}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
