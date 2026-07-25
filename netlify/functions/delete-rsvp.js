const { getStore } = require("@netlify/blobs");

exports.handler = async function(event) {
  const CORS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: CORS, body: "" };
  if (event.httpMethod !== "DELETE") return { statusCode: 405, headers: CORS, body: JSON.stringify({ error: "Method not allowed" }) };

  const password = (process.env.ADMIN_PASSWORD || "").trim();
  const key      = ((event.queryStringParameters || {}).key || "").trim();
  const id       = ((event.queryStringParameters || {}).id  || "").trim();

  if (!password) return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: "ADMIN_PASSWORD not set" }) };
  if (key !== password) return { statusCode: 401, headers: CORS, body: JSON.stringify({ error: "Unauthorized" }) };
  if (!id) return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: "Missing id" }) };

  try {
    const siteID = process.env.NETLIFY_SITE_ID || process.env.SITE_ID;
    const token  = process.env.NETLIFY_API_TOKEN || process.env.NETLIFY_AUTH_TOKEN;

    const store = getStore({ name: "rsvps", siteID, token });
    await store.delete(id);
    console.log("Deleted RSVP:", id);
    return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true, deleted: id }) };
  } catch (err) {
    console.error("delete-rsvp error:", err);
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: err.message }) };
  }
};
