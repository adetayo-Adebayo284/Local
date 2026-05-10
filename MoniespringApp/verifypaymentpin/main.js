// main.js
const bcrypt = require("bcryptjs");
const sdk = require("node-appwrite");

module.exports = async function ({ req, res, log, error }) {
  log("Verify PIN function started");

  const client = new sdk.Client()
    .setEndpoint(process.env.APPWRITE_ENDPOINT)
    .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
    .setKey(process.env.APPWRITE_API_KEY);
  const databases = new sdk.Databases(client);

 
  let payload;
  try {
    payload =
      typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
  } catch (e) {
    error("Invalid JSON:", e.message);
    return res.send(
      JSON.stringify({
        status: "error",
        message: "Invalid JSON: " + e.message,
      }),
      400,
      { "Content-Type": "application/json" }
    );
  }

  const { enteredPin, userDocId } = payload;
  if (!enteredPin || !userDocId) {
    error("Missing fields");
    return res.send(
      JSON.stringify({
        status: "error",
        message: "Missing enteredPin or userDocId",
      }),
      400,
      { "Content-Type": "application/json" }
    );
  }

  try {
    // 2️⃣ Fetch user document
    const userDoc = await databases.getDocument(
      process.env.APPWRITE_DATABASE_ID,
      process.env.APPWRITE_USERS_COLLECTION_ID,
      userDocId
    );

    const hashedPin = userDoc?.userPaymentPin;
    if (!hashedPin) {
      return res.send(JSON.stringify({ status: "no_pin" }), 200, {
        "Content-Type": "application/json",
      });
    }

    // 3️⃣ Compare PIN
    const isMatch = await bcrypt.compare(enteredPin, hashedPin);
    return res.send(
      JSON.stringify({ status: isMatch ? "match" : "invalid" }),
      200,
      { "Content-Type": "application/json" }
    );
  } catch (e) {
    error("Verify PIN Error:", e.message);
    return res.send(
      JSON.stringify({ status: "error", message: e.message }),
      500,
      { "Content-Type": "application/json" }
    );
  }
};
