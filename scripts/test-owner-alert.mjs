import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const apiKey = process.env.BREVO_API_KEY?.trim();
const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
const senderName = process.env.BREVO_SENDER_NAME?.trim();

if (!apiKey || !senderEmail || !senderName) {
  console.error(
    "Brevo is not configured. Set BREVO_API_KEY, BREVO_SENDER_EMAIL, and BREVO_SENDER_NAME in your environment file.",
  );
  process.exit(1);
}

const to = [
  { email: "festinacole373@gmail.com" },
  { email: "favmac007@gmail.com" },
];

const sample = {
  fullName: "Test Participant",
  email: "test.participant@example.com",
  dateOfBirth: "2000-01-01",
  phoneNumber: "033285333",
  address: "123 Test Street, Freetown, Sierra Leone",
  fee: "LE 1,000",
  generatedAt: new Date().toISOString(),
};

const htmlContent = `
  <div style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
      <div style="padding:24px 30px;background:#0f172a;color:#ffffff;">
        <p style="margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.8;">TEST ALERT</p>
        <h1 style="margin:0;font-size:22px;">Registration alert system is working</h1>
      </div>
      <div style="padding:26px 30px;">
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;">
          This is a <strong>test</strong> notification. No real registration was created.
        </p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:8px 0;color:#64748b;width:150px;">Full name</td><td style="padding:8px 0;">${sample.fullName}</td></tr>
          <tr><td style="padding:8px 0;color:#64748b;">Email</td><td style="padding:8px 0;">${sample.email}</td></tr>
          <tr><td style="padding:8px 0;color:#64748b;">Date of birth</td><td style="padding:8px 0;">${sample.dateOfBirth}</td></tr>
          <tr><td style="padding:8px 0;color:#64748b;">Phone number</td><td style="padding:8px 0;">${sample.phoneNumber}</td></tr>
          <tr><td style="padding:8px 0;color:#64748b;">Address</td><td style="padding:8px 0;">${sample.address}</td></tr>
          <tr><td style="padding:8px 0;color:#64748b;">Fee</td><td style="padding:8px 0;">${sample.fee}</td></tr>
          <tr><td style="padding:8px 0;color:#64748b;">Generated at</td><td style="padding:8px 0;">${sample.generatedAt}</td></tr>
        </table>
      </div>
      <div style="padding:16px 30px;background:#f1f5f9;font-size:12px;color:#64748b;text-align:center;">
        Automatic notification test for Fullstack Web Development registrations.
      </div>
    </div>
  </div>
`;

const textContent = [
  "TEST ALERT - Registration alert system is working",
  "",
  "This is a test notification. No real registration was created.",
  "",
  `Full name: ${sample.fullName}`,
  `Email: ${sample.email}`,
  `Date of birth: ${sample.dateOfBirth}`,
  `Phone number: ${sample.phoneNumber}`,
  `Address: ${sample.address}`,
  `Fee: ${sample.fee}`,
  `Generated at: ${sample.generatedAt}`,
].join("\n");

try {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        email: senderEmail,
        name: senderName,
      },
      to,
      subject: "TEST - Fullstack Web Development registration alert",
      htmlContent,
      textContent,
    }),
  });

  const responseText = await response.text();

  if (!response.ok) {
    console.error(`Brevo request failed (${response.status}): ${responseText.slice(0, 500)}`);
    process.exit(1);
  }

  console.log(`Test alert sent to ${to.length} owner emails. Brevo status: ${response.status}`);

  try {
    const payload = JSON.parse(responseText);
    console.log(`Brevo message ID: ${payload.messageId ?? "not returned"}`);
  } catch {
    console.log("Brevo response was not JSON.");
  }
} catch (error) {
  console.error("Could not reach Brevo:", error?.message ?? error);
  process.exit(1);
}
