export const otpEmailTemplate = ({ otp, name, minutes }) => `
<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #eee;border-radius:8px">
  <h2 style="color:#222">Mahera Fashion</h2>
  <p>Hi ${name || "there"},</p>
  <p>Your verification code is:</p>
  <p style="font-size:32px;font-weight:bold;letter-spacing:6px;color:#000">${otp}</p>
  <p>This code will expire in <b>${minutes} minutes</b>.</p>
  <p style="color:#888;font-size:12px">If you didn't request this, please ignore this email.</p>
</div>
`;
