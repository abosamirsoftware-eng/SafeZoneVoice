const { AccessToken } = require("livekit-server-sdk");

exports.handler = async (event) => {

  const identity = event.queryStringParameters.identity;

  const isAdmin = identity === "admin"; // 👑 أي اسم admin يدخل يبقى أدمن

  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const url = process.env.LIVEKIT_URL;

  const token = new AccessToken(apiKey, apiSecret, {
    identity: identity || "guest",
    metadata: JSON.stringify({ role: isAdmin ? "admin" : "user" })
  });

  token.addGrant({
    roomJoin: true,
    room: "SafeZone",
    canPublish: true,
    canSubscribe: true
  });

  return {
    statusCode: 200,
    body: JSON.stringify({
      token: token.toJwt(),
      url
    })
  };
};