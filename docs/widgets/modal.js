import { byTestId } from '../dom.js';

function decisionLabel(returnValue) {
  if (returnValue === 'confirm') {
    return 'Confirmed';
  }
  return 'Cancelled';
}

export function initModal() {
  const openButton = byTestId('modal-open');
  const dialog = byTestId('modal-dialog');
  const result = byTestId('modal-result');
  const dialogForm = dialog.querySelector('form');

  openButton.addEventListener('click', () => {
    dialog.returnValue = '';
    dialog.showModal();
  });
  dialogForm.addEventListener('submit', (event) => {
    event.preventDefault();
    dialog.close(event.submitter?.value ?? 'cancel');
  });
  dialog.addEventListener('close', () => {
    result.textContent = decisionLabel(dialog.returnValue);
  });
}
