// api/hibp.js - Rota serverless (Vercel)
const HIBP_API_KEY = process.env.HIBP_API_KEY; // 🔐 Armazenada como variável de ambiente

export default async function handler(req, res) {
  const { email } = req.query;

  if (!email) {
    return res.status(400).json({ error: 'Parâmetro "email" é obrigatório.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Formato de e-mail inválido.' });
  }

  if (!HIBP_API_KEY) {
    return res.status(500).json({ error: 'Chave da API não configurada no servidor.' });
  }

  try {
    const response = await fetch(`https://haveibeenpwned.com/api/v3/breachedaccount/${email}`, {
      headers: {
        'User-Agent': 'Verificador-Pessoal',
        'hibp-api-key': HIBP_API_KEY
      }
    });

    if (response.status === 404) {
      return res.status(200).json({ found: false });
    }

    if (response.status === 200) {
      const breaches = await response.json();
      return res.status(200).json({
        found: true,
        breaches_count: breaches.length,
        breaches: breaches.map(b => b.Name)
      });
    }

    if (response.status === 429) {
      return res.status(429).json({ error: 'Muitas requisições. Tente novamente mais tarde.' });
    }

    return res.status(response.status).json({ 
      error: `Erro da API HIBP: ${response.status}` 
    });

  } catch (err) {
    return res.status(500).json({ error: 'Erro de conexão com o serviço de vazamentos.' });
  }
}

export const config = {
  runtime: 'nodejs'
};