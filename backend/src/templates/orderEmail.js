export const orderConfirmationTemplate = ({ order, accountCreated, tempPassword, email, clientUrl }) => {
  const itemsHtml = order.items
    .map(
      (it) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #f2e4e8;font-size:13px;color:#2a1520">
          <b>${it.name}</b>${it.size ? ` · Size: ${it.size}` : ""}${it.color ? ` · ${it.color}` : ""} × ${it.quantity}
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #f2e4e8;font-size:13px;text-align:right;font-weight:bold;color:#6e1a3c">
          ৳${(it.price * it.quantity).toLocaleString("en-BD")}
        </td>
      </tr>`
    )
    .join("");

  const accountBlock = accountCreated
    ? `
    <div style="margin:20px 0;padding:16px;background:#fbf3f5;border:1px solid #ebc9d1;border-radius:10px">
      <p style="margin:0 0 6px;font-size:14px;font-weight:bold;color:#6e1a3c">✨ Your Mahera Fashion Account is Ready!</p>
      <p style="margin:0 0 8px;font-size:13px;color:#444">Amra apnar order er shathe automatic ekta account create kore diyechi jate apni sob order track korte paren:</p>
      <p style="margin:4px 0;font-size:13px"><b>Login Email:</b> ${email}</p>
      ${
        tempPassword
          ? `<p style="margin:4px 0;font-size:13px"><b>Temporary Password:</b> <code style="background:#fff;padding:2px 8px;border-radius:4px;font-weight:bold;color:#6e1a3c">${tempPassword}</code></p>`
          : `<p style="margin:4px 0;font-size:13px"><b>Password:</b> Checkout e je password set korechen shetai</p>`
      }
      <p style="margin:10px 0 0;font-size:12px;color:#666">
        Jekono shomoy <a href="${clientUrl}/forgot-password" style="color:#6e1a3c;font-weight:bold">Forgot Password</a> diye notun password set korte parben.
      </p>
    </div>`
    : "";

  return `
<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #f0dfe4;border-radius:14px;background:#ffffff">
  <div style="text-align:center;border-bottom:2px solid #f5e6e8;padding-bottom:16px">
    <h1 style="margin:0;color:#6e1a3c;font-size:24px">Mahera <span style="color:#b8893f">Fashion</span></h1>
    <p style="margin:4px 0 0;font-size:12px;color:#777">Stay Stylish, Stay Confident</p>
  </div>

  <h2 style="color:#2a1520;font-size:18px;margin:20px 0 6px">Order Confirmed! 🎉</h2>
  <p style="margin:0;font-size:13px;color:#555">
    Hi <b>${order.shippingAddress.fullName}</b>, apnar order safely receive hoyeche.
  </p>

  <div style="margin:16px 0;padding:12px 16px;background:#6e1a3c;color:#fff;border-radius:10px;display:flex;justify-content:space-between">
    <span>Order Number: <b style="color:#e3c58f">${order.orderNumber}</b></span>
  </div>

  <table style="width:100%;border-collapse:collapse;margin-top:12px">
    ${itemsHtml}
    <tr>
      <td style="padding:8px 0;font-size:13px;color:#666">Subtotal</td>
      <td style="padding:8px 0;font-size:13px;text-align:right">৳${order.subtotal.toLocaleString("en-BD")}</td>
    </tr>
    <tr>
      <td style="padding:4px 0;font-size:13px;color:#666">Delivery Fee</td>
      <td style="padding:4px 0;font-size:13px;text-align:right">${order.shippingFee === 0 ? "FREE" : `৳${order.shippingFee}`}</td>
    </tr>
    <tr>
      <td style="padding:10px 0 0;font-size:15px;font-weight:bold;color:#6e1a3c">Total Payable (${order.paymentMethod.toUpperCase()})</td>
      <td style="padding:10px 0 0;font-size:16px;font-weight:bold;text-align:right;color:#6e1a3c">৳${order.total.toLocaleString("en-BD")}</td>
    </tr>
  </table>

  ${accountBlock}

  <div style="margin-top:18px;font-size:12px;color:#555;background:#fafafa;padding:12px;border-radius:8px">
    <b>Shipping To:</b> ${order.shippingAddress.fullName}, ${order.shippingAddress.phone}<br/>
    ${[order.shippingAddress.addressLine, order.shippingAddress.area, order.shippingAddress.district].filter(Boolean).join(", ")}
  </div>

  <div style="text-align:center;margin-top:22px">
    <a href="${clientUrl}/track-order?order=${encodeURIComponent(order.orderNumber)}&phone=${encodeURIComponent(order.shippingAddress.phone)}"
       style="display:inline-block;background:#6e1a3c;color:#fff;text-decoration:none;padding:10px 24px;border-radius:999px;font-size:13px;font-weight:bold">
      Track Your Order
    </a>
  </div>
</div>`;
};
