const axios = require("axios");

// Asks Google who the access token belongs to, so nobody can log in with someone else's email.
async function getGoogleUser(accessToken) {
  const { data: token } = await axios.get(
    "https://oauth2.googleapis.com/tokeninfo",
    { params: { access_token: accessToken } }
  );

  // The token must be made for AutoVid, not for another website.
  if (token.aud !== process.env.GOOGLE_CLIENT_ID) {
    throw new Error("The Google token belongs to another app");
  }

  const { data: user } = await axios.get(
    "https://www.googleapis.com/oauth2/v3/userinfo",
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );

  if (!user.email || String(user.email_verified) !== "true") {
    throw new Error("The Google email is not verified");
  }

  return { email: user.email, name: user.name };
}

module.exports = { getGoogleUser };
