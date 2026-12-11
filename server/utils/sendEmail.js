import nodemailer from "nodemailer";

export const sendEmail = async (options) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    service: process.env.SMTP_SERVICE,
    auth: {
      user: process.env.SMTP_MAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  const mailOptions = {
    from: process.env.SMTP_MAIL,
    to: options.email,
    subject: options.subject,
    text: options.message,
  };
  await transporter.sendMail(mailOptions);
};

// for order emails: never stops the order if the email fails or SMTP is not set up
export const sendEmailSafely = async (options) => {
  if (!process.env.SMTP_MAIL || !process.env.SMTP_PASSWORD) {
    return;
  }
  try {
    await sendEmail(options);
  } catch (error) {
    console.log("email not sent: ", error.message);
  }
};
