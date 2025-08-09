document.getElementById('checkBtn').addEventListener('click', async () => {
  const emails = document.getElementById('emailInput').value
    .split('\n')
    .map(email => email.trim())
    .filter(email => email && email.includes('@'));

  if (emails.length === 0) {
    alert('Por favor, insira pelo menos um e-mail válido.');
    return;
  }

  const resultsDiv = document.getElementById('results');
  resultsDiv.innerHTML = '<p class="loading">Verificando...</p>';

  let resultsHTML = '';

  for (const email of emails) {
    try {
      const response = await fetch(`/api/hibp?email=${encodeURIComponent(email)}`);
      const data = await response.json();

      if (data.error) {
        resultsHTML += `
        <div class="result error">
          <strong>${email}</strong>: ${data.error}
        </div>`;
      } else if (data.found) {
        const breachesList = data.breaches.map(b => `<li>${b}</li>`).join('');
        resultsHTML += `
        <div class="result found">
          <strong>${email}</strong>: Encontrado em ${data.breaches_count} vazamento(s)
          <ul class="breaches">${breachesList}</ul>
        </div>`;
      } else {
        resultsHTML += `
        <div class="result not-found">
          <strong>${email}</strong>: Nenhum vazamento encontrado ✅
        </div>`;
      }
    } catch (err) {
      resultsHTML += `
      <div class="result error">
        <strong>${email}</strong>: Falha na verificação - ${err.message}
      </div>`;
    }

    // Evita sobrecarga na API
    await new Promise(resolve => setTimeout(resolve, 1500));
  }

  resultsDiv.innerHTML = resultsHTML;
});