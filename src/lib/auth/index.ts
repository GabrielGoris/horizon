import { t } from "../../i18n/index.ts"
export const MIN_PASSWORD_LENGTH = 12;

export function getPasswordValidationMessage(password: string) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return t("auth.passwordMinLength", { min: MIN_PASSWORD_LENGTH });
  }

  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    return t("auth.incluaLetraMaiusculaMinusculaNumero");
  }

  return null;
}

export function getAuthErrorMessage(message: string) {
  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes('invalid login') || normalizedMessage.includes('invalid credentials')) {
    return t("auth.eMailOuSenhaIncorretos");
  }

  if (normalizedMessage.includes('email not confirmed')) {
    return t("auth.confirmeSeuEMailAntes");
  }

  if (normalizedMessage.includes('already registered') || normalizedMessage.includes('already been registered')) {
    return t("auth.esteEMailJaPossui");
  }

  if (normalizedMessage.includes('captcha')) {
    return t("auth.concluaAVerificacaoDeSeguranca");
  }

  if (normalizedMessage.includes('same password')) {
    return t("auth.aNovaSenhaPrecisaSer");
  }

  if (normalizedMessage.includes('current password') || normalizedMessage.includes('current_password')) {
    return t("auth.aSenhaAtualEstaIncorreta");
  }

  if (normalizedMessage.includes('password')) {
    return t("auth.aSenhaNaoAtendeAos");
  }

  if (normalizedMessage.includes('rate limit') || normalizedMessage.includes('too many')) {
    return t("auth.muitasTentativasAguardeAlgunsMinutos");
  }

  if (normalizedMessage.includes('otp') || normalizedMessage.includes('challenge')) {
    return t("auth.oCodigoInformadoEInvalido");
  }

  return t("auth.naoFoiPossivelConcluirA");
}
