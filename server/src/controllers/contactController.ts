import { Request, Response } from 'express';
import { sendEmail } from '../utils/mail';

export const sendContactMessage = async (req: Request, res: Response) => {
  const { name, email, message } = req.body;

  try {
    const htmlContent = `
      <h2>New Contact Form Submission</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Message:</strong></p>
      <p>${message}</p>
    `;

    const contactEmail = process.env.CONTACT_EMAIL || 'admin@example.com';
    await sendEmail(contactEmail, 'New Contact Form Submission', htmlContent);

    res.status(200).json({
      success: true,
      message: "Thank you for your feedback. We'll get back to you soon!",
    });
  } catch (error) {
    console.error('Error sending contact email:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message. Please try again later.',
    });
  }
};
