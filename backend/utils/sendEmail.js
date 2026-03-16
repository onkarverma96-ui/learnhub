import nodemailer from "nodemailer";

const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const mailOptions = {
      from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error("Email sending failed:", error.message);
    // Don't throw - email failure shouldn't break the flow
    return null;
  }
};

export const sendEnrollmentEmail = async (user, course) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0;">🎉 Enrollment Confirmed!</h1>
      </div>
      <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Hi <strong>${user.name}</strong>,</p>
        <p>You have been successfully enrolled in:</p>
        <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea;">
          <h2 style="margin: 0; color: #1f2937;">${course.title}</h2>
          <p style="color: #6b7280; margin: 8px 0 0 0;">${course.category}</p>
        </div>
        <p style="margin-top: 20px;">You can now access all the course content from your dashboard.</p>
        <a href="${process.env.FRONTEND_URL}/my-courses" 
           style="display: inline-block; background: #667eea; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 10px;">
          Go to My Courses
        </a>
        <p style="color: #9ca3af; margin-top: 30px; font-size: 12px;">
          If you have any questions, please contact our support team.
        </p>
      </div>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: `Enrollment Confirmed - ${course.title}`,
    html,
  });
};

export const sendCertificateEmail = async (user, course) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0;">🏆 Congratulations!</h1>
      </div>
      <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
        <p>Hi <strong>${user.name}</strong>,</p>
        <p>You have successfully completed the course:</p>
        <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #f5576c;">
          <h2 style="margin: 0; color: #1f2937;">${course.title}</h2>
        </div>
        <p style="margin-top: 20px;">Your certificate of completion is now available in your dashboard.</p>
        <a href="${process.env.FRONTEND_URL}/my-courses" 
           style="display: inline-block; background: #f5576c; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 10px;">
          View Certificate
        </a>
      </div>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: `Course Completed - ${course.title}`,
    html,
  });
};

export default sendEmail;
