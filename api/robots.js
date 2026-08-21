export default async (req, res) => {
  const { domain } = req.query;

  if (!domain) {
    return res.status(400).json({ error: 'Domain parameter is required' });
  }

  try {
    // Normalize domain
    let normalizedDomain = domain.toLowerCase();
    if (normalizedDomain.startsWith('http://') || normalizedDomain.startsWith('https://')) {
      normalizedDomain = normalizedDomain.replace(/^https?:\/\//i, '');
    }
    normalizedDomain = normalizedDomain.replace(/\/$/, '');

    const robotsUrl = `https://${normalizedDomain}/robots.txt`;
    const response = await fetch(robotsUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; RobotsTxtChecker/1.0)'
      }
    });

    if (response.ok) {
      const content = await response.text();
      return res.status(200).json({ content, domain: normalizedDomain });
    } else if (response.status === 404) {
      return res.status(404).json({ error: `No robots.txt found at ${normalizedDomain}/robots.txt` });
    } else {
      return res.status(response.status).json({ error: `Error fetching robots.txt: ${response.status} ${response.statusText}` });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: `Failed to fetch robots.txt: ${error.message}` });
  }
};
