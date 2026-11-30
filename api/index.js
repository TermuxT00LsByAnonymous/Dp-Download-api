export default async function handler(req, res) {
  // 1. Full CORS Headers (Kisi bhi frontend par CORS issue nahi aayega)
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  // Preflight request handle karne ke liye
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { number, type } = req.query;
  const protocol = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers.host;

  // Number mein se '+' ya spaces waghera clean karne ke liye (sirf digits rahenge)
  const cleanNumber = typeof number === 'string' ? number.replace(/[^0-9]/g, '') : '';

  // Agar number missing ya invalid ho toh guide aur credits dikhaye
  if (!cleanNumber) {
    return res.status(400).json({
      status: false,
      message: 'Please provide a WhatsApp number with country code (without +)',
      example: `${protocol}://${host}/api?number=923071234567`,
      developed_by: 'Steve Austin',
      join_group: 'https://t.me/+lhI8wm_iqhhmMDNk'
    });
  }

  // ==========================================================
  // MODE 1: Agar URL mein &type=image hai toh Direct Image show kare
  // ==========================================================
  if (type === 'image') {
    try {
      const targetUrl = `https://unavatar.io/whatsapp/${cleanNumber}`;

      const response = await fetch(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      if (!response.ok) {
        return res.status(response.status).json({
          status: false,
          message: 'Failed to fetch WhatsApp DP',
          developed_by: 'Steve Austin',
          join_group: 'https://t.me/+lhI8wm_iqhhmMDNk'
        });
      }

      // Image ka content type aur buffer le kar direct stream karein
      const contentType = response.headers.get('content-type') || 'image/jpeg';
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.status(200).send(buffer);
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: 'Error fetching image from upstream server',
        error: error.message,
        developed_by: 'Steve Austin',
        join_group: 'https://t.me/+lhI8wm_iqhhmMDNk'
      });
    }
  }

  // ==========================================================
  // MODE 2: Default JSON Response (Jismein aapki API ka Image URL hoga)
  // ==========================================================
  const myCustomImageUrl = `${protocol}://${host}/api?number=${cleanNumber}&type=image`;

  return res.status(200).json({
    status: true,
    number: cleanNumber,
    image_url: myCustomImageUrl,
    developed_by: 'Steve Austin',
    join_group: 'https://t.me/+lhI8wm_iqhhmMDNk'
  });
}
