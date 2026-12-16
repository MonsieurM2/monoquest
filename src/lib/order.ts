// Interactions des exercices « remettre dans l'ordre » (délégation globale).
export function setupOrderExercises(): void {
  document.addEventListener('click', (event) => {
    const target = event.target as Element;
    const block = target.closest<HTMLElement>('[data-order]');
    if (!block) return;

    const list = block.querySelector<HTMLElement>('.order-list');
    const feedback = block.querySelector<HTMLElement>('[data-order-feedback]');
    const status = block.querySelector<HTMLElement>('[data-order-status]');
    if (!list) return;

    const showFeedback = (message: string, state: 'correct' | 'wrong' | null): void => {
      if (!feedback) return;
      feedback.hidden = message.length === 0;
      feedback.textContent = message;
      feedback.classList.toggle('is-correct', state === 'correct');
      feedback.classList.toggle('is-wrong', state === 'wrong');
    };

    const syncButtons = (): void => {
      const rows = Array.from(list.querySelectorAll<HTMLElement>('.order-row'));
      rows.forEach((item, index) => {
        const up = item.querySelector<HTMLButtonElement>('[data-order-up]');
        const down = item.querySelector<HTMLButtonElement>('[data-order-down]');
        if (up) up.disabled = index === 0;
        if (down) down.disabled = index === rows.length - 1;
      });
    };

    const keepFocusInsideRow = (row: HTMLElement, pressed: HTMLButtonElement | null): void => {
      if (!pressed || !pressed.disabled) return;
      row.querySelector<HTMLButtonElement>('.order-move:not(:disabled)')?.focus();
    };

    const row = target.closest<HTMLElement>('.order-row');
    const pressedButton = target.closest<HTMLButtonElement>('.order-move');

    if (target.closest('[data-order-up]') && row) {
      const previous = row.previousElementSibling;
      if (!previous) return;
      list.insertBefore(row, previous);
      syncButtons();
      block.classList.remove('is-solved');
      showFeedback('', null);
      if (status) {
        const position = Array.from(list.children).indexOf(row) + 1;
        status.textContent = `Étape déplacée en position ${position} sur ${list.children.length}.`;
      }
      keepFocusInsideRow(row, pressedButton);
      return;
    }

    if (target.closest('[data-order-down]') && row) {
      const next = row.nextElementSibling;
      if (!next) return;
      list.insertBefore(next, row);
      syncButtons();
      block.classList.remove('is-solved');
      showFeedback('', null);
      if (status) {
        const position = Array.from(list.children).indexOf(row) + 1;
        status.textContent = `Étape déplacée en position ${position} sur ${list.children.length}.`;
      }
      keepFocusInsideRow(row, pressedButton);
      return;
    }

    if (target.closest('[data-order-check]')) {
      const rows = Array.from(list.querySelectorAll<HTMLElement>('.order-row'));
      const current = rows.map((item) => Number(item.dataset.orderRow));
      const correct = current.every((value, index) => value === index);
      block.classList.toggle('is-solved', correct);
      showFeedback(
        correct
          ? 'Bravo, l’ordre est correct.'
          : 'Pas encore : replace les étapes dans le bon ordre, puis vérifie à nouveau.',
        correct ? 'correct' : 'wrong',
      );
      return;
    }

    if (target.closest('[data-order-reset]')) {
      const initial = (block.dataset.orderInitial ?? '').split(',').map(Number);
      const rows = new Map(
        Array.from(list.querySelectorAll<HTMLElement>('.order-row')).map((item) => [
          Number(item.dataset.orderRow),
          item,
        ]),
      );
      initial.forEach((index) => {
        const item = rows.get(index);
        if (item) list.appendChild(item);
      });
      syncButtons();
      block.classList.remove('is-solved');
      showFeedback('', null);
      if (status) status.textContent = 'Ordre mélangé à nouveau.';
    }
  });
}
