import  db  from "~/utils/db";

export default defineEventHandler(async (event) => {
  const { token } = getQuery(event);

  if (!token || typeof token !== 'string') {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid token.",
    });
  }

  // 1. ค้นหาคำเชิญจาก token
  const invite = await db.invite.findUnique({
    where: { token },
    include: { board: true },
  });

  if (!invite) {
    throw createError({
      statusCode: 404,
      statusMessage: "Invitation not found or has expired.",
    });
  }

  // 2. ค้นหาผู้ใช้ที่รับคำเชิญจากอีเมล
  const invitedUser = await db.user.findUnique({
    where: { email: invite.email },
  });

  if (!invitedUser) {
    // ถ้าไม่พบผู้ใช้ คุณอาจ redirect ไปหน้าสมัครสมาชิกโดยให้กรอกอีเมลไว้แล้ว
    throw createError({
      statusCode: 404,
      statusMessage: "User not found. Please sign up first.",
    });
  }

  // 3. เพิ่มผู้ใช้เข้าไปใน Board members
  await db.board.update({
    where: { id: invite.boardId },
    data: {
      members: {
        connect: { id: invitedUser.id },
      },
    },
  });

  // 4. ลบคำเชิญออกจากฐานข้อมูลเพื่อไม่ให้ถูกนำมาใช้ซ้ำ
  await db.invite.delete({
    where: { id: invite.id },
  });

  return { message: `Successfully joined board "${invite.board.name}"!` };
});