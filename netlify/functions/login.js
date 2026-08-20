const { sign } = require("./utils/auth");

const SESSION_HOURS = 8;

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method not allowed" };
  }

  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
  const SECRET = process.env.ADMIN_TOKEN_SECRET;

  if (!ADMIN_PASSWORD || !SECRET) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        error:
          "Admin login isn't configured yet. Set ADMIN_PASSWORD and ADMIN_TOKEN_SECRET in your Netlify site's environment variables.",
      }),
    };
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: "Bad request" }) };
  }

  if (body.password !== ADMIN_PASSWORD) {
    // Small delay to slow down brute-force guessing.
    await new Promise((r) => setTimeout(r, 400));
    return {
      statusCode: 401,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Incorrect password" }),
    };
  }

  const token = sign(
    { role: "admin", exp: Date.now() + SESSION_HOURS * 60 * 60 * 1000 },
    SECRET
  );

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, expiresInHours: SESSION_HOURS }),
  };
};
