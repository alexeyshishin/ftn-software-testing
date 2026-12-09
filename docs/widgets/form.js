import { byTestId } from '../dom.js';

const NAME_MIN_LENGTH = 2;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

export function initForm() {
  const nameInput = byTestId('form-name');
  const { form } = nameInput;
  const emailInput = byTestId('form-email');
  const nameError = byTestId('form-name-error');
  const emailError = byTestId('form-email-error');
  const success = byTestId('form-success');

  function isNameValid() {
    return nameInput.value.trim().length >= NAME_MIN_LENGTH;
  }

  function isEmailValid() {
    return EMAIL_PATTERN.test(emailInput.value);
  }

  function showFieldState(input, error, isValid) {
    error.hidden = isValid;
    if (isValid) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    } else {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
    }
  }

  function showSuccess() {
    success.textContent = `Thanks, ${nameInput.value.trim()}!`;
    success.hidden = false;
  }

  function clearFeedback() {
    showFieldState(nameInput, nameError, true);
    showFieldState(emailInput, emailError, true);
    success.hidden = true;
    success.textContent = '';
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const nameValid = isNameValid();
    const emailValid = isEmailValid();
    showFieldState(nameInput, nameError, nameValid);
    showFieldState(emailInput, emailError, emailValid);
    if (nameValid && emailValid) {
      showSuccess();
    } else {
      success.hidden = true;
      success.textContent = '';
    }
  });
  form.addEventListener('reset', clearFeedback);
}
