export class Toasts {
  constructor(root) {
    this.root = root;
  }

  show({ title, desc, variant = 'info', timeoutMs = 4000 } = {}) {
    const el = document.createElement('div');
    el.className = `toast ${variant}`;

    const titleEl = document.createElement('div');
    titleEl.className = 'title';
    titleEl.textContent = title || 'Notification';

    const descEl = document.createElement('div');
    descEl.className = 'desc';
    descEl.textContent = desc || '';

    el.appendChild(titleEl);
    el.appendChild(descEl);

    this.root.appendChild(el);

    const remove = () => {
      if (el.parentNode) el.parentNode.removeChild(el);
    };

    el.addEventListener('click', remove);

    if (timeoutMs > 0) setTimeout(remove, timeoutMs);
    return remove;
  }
}
