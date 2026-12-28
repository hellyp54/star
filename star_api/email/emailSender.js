require("dotenv").config();
const axios = require("axios");
const { getAccessToken } = require("../auth/refreshTokens");


async function emailSender(user, content, templateType) {
  const { orderId, deliveryDate, amount, orderSummary } = content;
  const generateOrderTableHTML = (summary = []) => {
    if (!Array.isArray(summary)) return "<p>No items in your order.</p>";

    const rows = summary.map(item => `
    <tr>
      <td>${item.name}</td>
      <td style="text-align:center;">${item.quantity}</td>
      <td style="text-align:right;">₹${item.price}</td>
      <td style="text-align:right;">₹${item.total}</td>
    </tr>
  `).join('');

    return `
    <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse; width: 100%; font-family: Arial;">
      <thead style="background-color: #f2f2f2;">
        <tr>
          <th>Product</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Price</th>
          <th style="text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
  };


  try {
    const accessToken = await getAccessToken();

    // const imageUrl = "https://a.storyblok.com/f/165154/1280x720/3db14c2a3d/03_handwritten-thank-you-card-example.jpg";
    const logo = "https://teezcot.com.au/assets/logos/logo_black.png"
    console.log("Content is smarter", content[0]?.title, content);
    const userFirstName = user?.firstName || user[0]?.firstName || "";
    const userLastName = user?.lastName || user[0]?.lastName || "";
    const orderSummaryTable = generateOrderTableHTML(orderSummary);
    let emailBody = "";
    if (templateType === "order") {
      emailBody = `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
      <h1>Wohoo✨🎉 - ${userFirstName} ${userLastName},</h1>
      <p>Your order <strong>${orderId}</strong> has been placed successfully!</p>
      <p><strong>Estimated Delivery:</strong> ${deliveryDate}</p>

      <h2>🧾 Order Summary:</h2>
      ${orderSummaryTable}
      <p><strong>Total Amount:</strong> ₹${amount}</p>
      
      <img src="${logo}" alt="Teezcot Logo" style="margin-top: 20px; height: 100px;" />
      <br/>
      <h1>TEEZCOT </h1>
        <h3>Complete Apparel Solutions</h3>
        <h4>Website: https://teezcot.com.au</h4>
        <span><a href="https://www.instagram.com/teezcot_australia/">INSTAGRAM</span>&nbsp;
        <span><a href="https://www.facebook.com/profile.php?id=61572588116149">FACEBOOK</span>&nbsp;
        <span><a href="https://www.linkedin.com/company/teezcot/">LINKEDIN</span>
    </div>
      `;
    } else {
      emailBody = `
        <h1>Holla! ${userFirstName} ${userLastName},</h1>
        <h3> ${content[0]?.title}</h3>
        <h4>${content[0]?.description}</h4>
        <img src="${logo}" alt="Teezcot Logo" style="height:120px;" />
        <br/>
        <h1>TEEZCOT </h1>
        <h5>Complete Apparel Solutions<h5>
        <p>Website: https://teezcot.com.au</p>
        <span><a href="https://www.instagram.com/teezcot_australia/">INSTAGRAM</span>
        <span><a href="https://www.facebook.com/profile.php?id=61572588116149">FACEBOOK</span>
        <span><a href="https://www.linkedin.com/company/teezcot/">LINKEDIN</span>
      `;
    }
    const emailPayload = {
      message: {
        subject: "TEEZCOT",
        body: {
          contentType: "HTML",
          content: emailBody,
        },
        toRecipients: [
          {
            emailAddress: { address: user?.email ? user?.email : user[0]?.email },
          },
        ],
      },
      saveToSentItems: true,
    };
    // <img src="${imageUrl}" alt="Thank You Card" style="max-width:100%; height:auto;" />


    const graphResponse = await axios.post(
      `https://graph.microsoft.com/v1.0/me/sendMail`,
      emailPayload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );
    console.log("Email API Status:", graphResponse.status);
    console.log("Email sent to:", user.email);
    console.log("GraphicsResponse", graphResponse)
    if (graphResponse.status) {
      console.log("✅ Email sent successfully via Microsoft Graph!");
    }

    console.log("✅ Email sent successfully via Microsoft Graph!");
  } catch (error) {
      console.error("❌ Email sending failed:",error.response?.data || error.message);

    throw error;
}
}

module.exports = emailSender;