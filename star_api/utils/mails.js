// const nodemailer = require("nodemailer");
// require("dotenv").config();

// const transporter = nodemailer.createTransport({
//   host: "smtp.titan.email",
//   port: 465,
//   secure: true,
//   auth: {
//     user: process.env.EMAIL_USER, // contact@samruddhicrystals.com
//     pass: process.env.EMAIL_PASS, // Titan email password
//   },
// });

// async function sendMail({ to, subject, html }) {
//   return transporter.sendMail({
//     from: `"Samruddhi Crystals" <${process.env.EMAIL_USER}>`,
//     to,
//     subject,
//     html,
//   });
// }

// module.exports = sendMail;
