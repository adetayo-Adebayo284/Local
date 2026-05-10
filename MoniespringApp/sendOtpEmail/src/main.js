const sdk = require("node-appwrite");
const sgMail = require("@sendgrid/mail");

module.exports = async function (req, res) {
  const client = new sdk.Client();
  const databases = new sdk.Databases(client);

  client
    .setEndpoint(req.env.APPWRITE_ENDPOINT)
    .setProject(req.env.APPWRITE_FUNCTION_PROJECT_ID)
    .setKey(req.env.APPWRITE_API_KEY);

  const databaseId = req.env.APPWRITE_DATABASE_ID;
  const collectionId = req.env.OTP_COLLECTION_ID;

  const { email } = JSON.parse(req.body || "{}");

  if (!email) {
    console.log(" Email is missing from request body");
    return res.send("Email is required", 400);
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  console.log(" Generated OTP:", code);
  console.log(" Attempting to send OTP to:", email);

  try {
 
    await databases.createDocument(databaseId, collectionId, "unique()", {
      email,
      code,
      expiresAt,
    });

    sgMail.setApiKey(req.env.SENDGRID_API_KEY);

    const msg = {
      to: email,
      from: req.env.SENDER_EMAIL,
      subject: "Your Verification Code",
      text: `Your verification code is: ${code}`,
      html: `<p>Your verification code is: <strong>${code}</strong></p>`,
    };

    try {
      await sgMail.send(msg);
      console.log("✅ OTP email successfully sent.");
    } catch (emailErr) {
      console.error(
        "❌ Failed to send email:",
        emailErr?.response?.body || emailErr.message
      );
    }

    return res.json({ success: true, message: "OTP sent" });
  } catch (error) {
    console.error("❌ General Error:", error.message || error);
    return res.send("Failed to send OTP", 500);
  }
};
