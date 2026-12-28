// auth/getTokens.js

const axios = require('axios');
require('dotenv').config();

async function getTokens(authCode) {
  const url = 'https://login.microsoftonline.com/c65d5d59-35c6-4f72-9b43-a448be1ff70a/oauth2/v2.0/token';

  const params = new URLSearchParams();
  params.append('client_id', process.env.CLIENT_ID);
  params.append('scope', 'https://graph.microsoft.com/.default offline_access');
  params.append('code', authCode);
  params.append('redirect_uri', process.env.REDIRECT_URI);
  params.append('grant_type', 'authorization_code');
  params.append('client_secret', process.env.CLIENT_SECRET);

  const response = await axios.post(url, params.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });

  console.log('Access Token:', response.data.access_token);
  console.log('Refresh Token:', response.data.refresh_token);
  return response.data;
}

// Usage: node auth/getTokens.js <AUTH_CODE>
if (require.main === module) {
  const code = process.argv[2];
  if (!code) {
    console.error('Missing code: node auth/getTokens.js <AUTH_CODE>');
    process.exit(1);
  }

  getTokens(code);
}
