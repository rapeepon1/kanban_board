import  db  from "~/utils/db";
import { nanoid } from "nanoid";

export default defineEventHandler(async (event) => {
  const { boardId, invitedEmail } = await readBody(event);
  
  // ดึง userId ของผู้ใช้ที่กำลังล็อกอิน
  // ดึงข้อมูล session ได้จาก useAuthSession() หรือฟังก์ชันที่คล้ายกัน
  const currentUserId = ""; 

  try {
    const inviteToken = nanoid();

    // สร้างข้อมูลคำเชิญในฐานข้อมูลโดยใช้ 'connect'
    const newInvite = await db.invite.create({
      data: {
        email: invitedEmail,
        token: inviteToken,
        // connect เพื่อเชื่อมโยงกับ Board ที่มีอยู่
        board: {
          connect: {
            id: boardId,
          },
        },
        // connect เพื่อเชื่อมโยงกับ User ที่สร้างคำเชิญ
        user: {
          connect: {
            id: currentUserId,
          },
        },
      },
    });

    return { message: "Invitation sent successfully!", invite: newInvite };
  } catch (error) {
  }
});