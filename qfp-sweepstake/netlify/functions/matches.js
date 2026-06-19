const https = require('https');

exports.handler = async function(event, context) {
  const API_KEY = process.env.FOOTBALL_API_KEY;

  // Try WC code first, then numeric ID
  const urls = [
    'https://api.football-data.org/v4/competitions/WC/matches',
    'https://api.football-data.org/v4/competitions/2000/matches'
  ];

  for (const url of urls) {
    try {
      const data = await fetchUrl(url, API_KEY);
      const parsed = JSON.parse(data);
      if (parsed.matches && parsed.matches.length > 0) {
        return {
          statusCode: 200,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          },
          body: data
        };
      }
    } catch (e) {
      continue;
    }
  }

  return {
    statusCode: 503,
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ error: 'Could not fetch match data' })
  };
};

function fetchUrl(url, apiKey) {
  return new Promise((resolve, reject) => {
    const options = {
      headers: { 'X-Auth-Token': apiKey }
    };
    https.get(url, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}
