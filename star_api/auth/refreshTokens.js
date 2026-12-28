const qs = require('qs');
const axios = require('axios');
require('dotenv').config();

async function getAccessToken() {
    console.log("🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄🦄", process.env.CLIENT_ID, process.env.CLIENT_SECRET, process.env.REFRESH_TOKEN, process.env.TENANT_ID)
    //   const params = new URLSearchParams();
    //   params.append('client_id', process.env.CLIENT_ID);
    //   params.append('client_secret', process.env.CLIENT_SECRET);
    //   params.append('scope', 'https://graph.microsoft.com/.default');
    //   params.append('refresh_token', process.env.REFRESH_TOKEN);
    //   params.append('grant_type', 'refresh_token');
    const data = qs.stringify({
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,
        grant_type: "refresh_token",
        refresh_token: process.env.REFRESH_TOKEN,
        scope: "openid profile offline_access Mail.Send User.Read"
    });

    try {
        const response = await axios.post(
            `https://login.microsoftonline.com/${process.env.TENANT_ID}/oauth2/v2.0/token`,
            data,
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            }
        );
        console.log("Diverse ✅✅✅✅✅✅✅", response, "{}", response.data.access_token)
        return response.data.access_token;
    } catch (error) {
        console.error('🔴 Microsoft Token Error:', error.response?.data || error.message);
        throw error;
    }
}

module.exports = { getAccessToken };
