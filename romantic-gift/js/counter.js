export function startCounter(container, startDate) {
  const start = new Date(startDate).getTime();
  const fields = [...container.querySelectorAll('[data-time]')];

  function update() {
    if (!Number.isFinite(start)) {
      fields.forEach(field => { field.textContent = '–'; });
      return;
    }
    const elapsed = Math.max(0, Math.floor((Date.now() - start) / 1000));
    const values = {
      days: Math.floor(elapsed / 86400).toLocaleString('en'),
      hours: Math.floor(elapsed / 3600) % 24,
      minutes: Math.floor(elapsed / 60) % 60,
      seconds: elapsed % 60,
    };
    fields.forEach(field => {
      field.textContent = String(values[field.dataset.time]).padStart(field.dataset.time === 'days' ? 1 : 2, '0');
    });
  }

  update();
  if (!Number.isFinite(start)) return () => {};
  const timer = setInterval(update, 1000);
  return () => clearInterval(timer);
}
