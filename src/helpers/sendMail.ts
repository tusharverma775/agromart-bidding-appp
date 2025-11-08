import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export const sendMail = async (
  email: string,
  mailSubject: string,
  content: string
): Promise<void> => {
  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.SMTP_MAIL!,
        pass: process.env.SMTP_PASSWORD!,
      },
    });

    const mailOptions = {
      from: process.env.SMTP_MAIL!,
      to: email,
      subject: mailSubject,
      html: content,
    };

    await transporter.sendMail(mailOptions);
    console.log("Email sent successfully to:", email);
  } catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Failed to send email.");
  }
};
