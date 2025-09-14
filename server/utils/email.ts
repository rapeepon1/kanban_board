import nodemailer from "nodemailer";
import { defineEventHandler } from "h3";

export const sendInviteEmail = async (toEmail: string, token: string) => {
  // สร้าง transporter สำหรับส่งอีเมล
  const transporter = nodemailer.createTransport({
    host: "smtp.example.com", 
    port: 587, 
    secure: false, 
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // สร้างลิงก์สำหรับเชิญ
  const inviteLink = `http://localhost:3000/accept-invite?token=${token}`; 

  // ส่งอีเมล
  await transporter.sendMail({
    from: '"Kanban App" <no-reply@kanban.com>',
    to: toEmail,
    subject: "You've been invited to a board!",
    html: `<p>Click the link below to accept the invitation:</p><a href="${inviteLink}">Accept Invitation</a>`,
  });
};