/* Booking form: saves to Supabase, then emails the clinic via FormSubmit.
   Needs config.js to be loaded first. */
(() => {
  const MAIL_ENDPOINT = 'https://formsubmit.co/ajax/tovmasyannarek008@gmail.com';

  const form = document.getElementById('booking-form');
  const btn = document.getElementById('form-submit-btn');
  const success = document.getElementById('form-success');
  const error = document.getElementById('form-error');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (form.company.value) return; // spam trap

    success.classList.remove('show');
    error.classList.remove('show');
    btn.disabled = true;
    btn.classList.add('loading');

    const data = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      service: form.service.value,
      visit_date: form.date.value,
      visit_time: form.time.value,
      notes: form.notes.value.trim()
    };
    const serviceName = form.service.selectedOptions[0].textContent.trim();

    try {
      const saved = await fetch(SUPABASE_URL + '/rest/v1/bookings', {
        method: 'POST',
        headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(data)
      });
      if (!saved.ok) throw new Error(saved.status + ' ' + await saved.text());

      success.classList.add('show');
      form.reset();

      // The booking is already saved, so an email failure is only logged
      fetch(MAIL_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: 'Նոր հայտ՝ ' + data.name,
          _template: 'table',
          _captcha: 'false',
          'Անուն': data.name,
          'Հեռախոս': data.phone,
          'Ծառայություն': serviceName,
          'Ամսաթիվ': data.visit_date,
          'Ժամ': data.visit_time,
          'Նշումներ': data.notes
        })
      })
        .then(r => r.json())
        .then(r => { if (String(r.success) !== 'true') console.error('Email not sent:', r.message); })
        .catch(err => console.error('Email not sent:', err));
    } catch (err) {
      console.error('Booking error:', err);
      error.classList.add('show');
    } finally {
      btn.disabled = false;
      btn.classList.remove('loading');
    }
  });
})();
