import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Skill from '@/lib/models/Skill';

const INITIAL_SKILLS = [
  {
    id: '1',
    title: 'Ngưng Tụ Trấn Linh Trụ',
    description: 'Tạo một tháp phòng ngự tập trung linh lực bắn ra các luồng linh khí công kích kẻ địch lân cận.',
    spiritCost: 15,
    stoneCosts: { blue: 15, red: 0, gold: 0 },
    maxLevel: 5,
    levelEffects: ['+100 Sát thương cơ bản', '+150 Sát thương, +10% tốc đánh', '+200 Sát thương, Tầm bắn +1', '+250 Sát thương, giảm 15% hồi chiêu', 'Triệu hồi tối đa 2 Trấn Linh Trụ đồng thời'],
    levelReqs: [1, 5, 10, 15, 20],
    prerequisiteId: null, prerequisiteLevel: null, tier: 1, icon: '🏰',
  },
  {
    id: '2',
    title: 'Cổ Trận Sát Thương',
    description: 'Kích hoạt trận pháp thượng cổ giúp tăng sát thương chí mạng cho tất cả Trấn Linh Trụ trong tầm hoạt động.',
    spiritCost: 20,
    stoneCosts: { blue: 20, red: 5, gold: 0 },
    maxLevel: 3,
    levelEffects: ['+20% Sát thương chí mạng', '+40% Sát thương chí mạng, +5% tỉ lệ chí mạng', '+60% Sát thương chí mạng, Trấn Linh Trụ có 15% cơ hội bắn tia sét lan'],
    levelReqs: [5, 10, 15],
    prerequisiteId: '1', prerequisiteLevel: 2, tier: 2, icon: '🌸',
  },
  {
    id: '3',
    title: 'Phú Cường Linh Thạch',
    description: 'Mỗi khi tiêu diệt một con yêu thú, trận địa sẽ thu về nhiều hơn Linh Thạch tích lũy để tăng cường sức mạnh.',
    spiritCost: 25,
    stoneCosts: { blue: 25, red: 0, gold: 3 },
    maxLevel: 5,
    levelEffects: ['+10% Linh Thạch nhận thêm', '+20% Linh Thạch nhận thêm', '+30% Linh Thạch nhận thêm', '+40% Linh Thạch nhận thêm', '+50% Linh Thạch nhận thêm, nhận ngay 50 Linh thạch khởi đầu trận'],
    levelReqs: [1, 8, 15, 22, 30],
    prerequisiteId: null, prerequisiteLevel: null, tier: 1, icon: '💎',
  },
  {
    id: '4',
    title: 'Vô Kiếm Sát Trận',
    description: 'Triệu hồi hàng vạn thanh kiếm khí lượn vòng, quét sạch tất cả yêu thú lọt vào phạm vi phòng thủ tối thượng.',
    spiritCost: 30,
    stoneCosts: { blue: 30, red: 10, gold: 5 },
    maxLevel: 1,
    levelEffects: ['Gây 1500 sát thương diện rộng toàn bản đồ, làm choáng yêu thú trong 2 giây'],
    levelReqs: [15],
    prerequisiteId: '2', prerequisiteLevel: 1, tier: 3, icon: '⚔️',
  },
  {
    id: '5',
    title: 'U Minh Chướng Khí',
    description: 'Phủ sương mù độc địa làm chậm tốc độ di chuyển và giảm phòng ngự của yêu quái đi vào trận pháp.',
    spiritCost: 18,
    stoneCosts: { blue: 18, red: 8, gold: 0 },
    maxLevel: 3,
    levelEffects: ['Làm chậm 30% tốc độ di chuyển của yêu thú', 'Làm chậm 40% tốc độ, giảm 10 giáp phép yêu thú', 'Làm chậm 50% tốc độ, giảm 20 giáp phép, quái bị dính độc mất 2% HP mỗi giây'],
    levelReqs: [8, 12, 18],
    prerequisiteId: '1', prerequisiteLevel: 3, tier: 2, icon: '💨',
  },
  {
    id: '6',
    title: 'Ngũ Hành Linh Mạch',
    description: 'Khai thông linh mạch ngũ hành giúp tăng tốc độ đánh và hồi phục năng lượng cho toàn bộ phòng tuyến.',
    spiritCost: 35,
    stoneCosts: { blue: 35, red: 0, gold: 8 },
    maxLevel: 5,
    levelEffects: ['+25% Tốc độ đánh & hồi phục năng lượng', '+30% Tốc độ đánh & hồi phục năng lượng', '+35% Tốc độ đánh & hồi phục năng lượng', '+40% Tốc độ đánh & hồi phục năng lượng', '+50% Tốc độ đánh, giảm 10% giá triệu hồi trụ phòng thủ'],
    levelReqs: [10, 15, 20, 25, 30],
    prerequisiteId: '3', prerequisiteLevel: 2, tier: 2, icon: '🌀',
  }
];

export async function GET() {
  try {
    await dbConnect();
    let dbSkills = await Skill.find({}).sort({ tier: 1, id: 1 });
    
    if (dbSkills.length === 0) {
      // Auto seed if DB is empty
      await Skill.insertMany(INITIAL_SKILLS);
      dbSkills = await Skill.find({}).sort({ tier: 1, id: 1 });
    }
    
    // Return clean JSON array mapping the database documents
    const mappedSkills = dbSkills.map(doc => {
      const obj = doc.toObject();
      return {
        id: obj.id,
        title: obj.title,
        description: obj.description,
        spiritCost: obj.spiritCost,
        stoneCosts: obj.stoneCosts || { blue: obj.spiritCost || 0, red: 0, gold: 0 },
        maxLevel: obj.maxLevel,
        levelEffects: obj.levelEffects,
        levelReqs: obj.levelReqs || [],
        prerequisiteId: obj.prerequisiteId,
        prerequisiteLevel: obj.prerequisiteLevel,
        tier: obj.tier,
        icon: obj.icon
      };
    });

    return NextResponse.json(mappedSkills);
  } catch (error) {
    console.error('Failed to get skills from DB:', error);
    return NextResponse.json(
      { error: 'Không thể kết nối cơ sở dữ liệu để tải Linh Kỹ' },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await dbConnect();
    const skills = await req.json();
    
    if (!Array.isArray(skills)) {
      return NextResponse.json(
        { error: 'Dữ liệu không đúng định dạng mảng Linh Kỹ' },
        { status: 400 }
      );
    }
    
    // Wipe and batch replace to sync everything cleanly
    await Skill.deleteMany({});
    
    // Remove Mongoose properties to prevent key collisions
    const cleanSkills = skills.map(({ _id, createdAt, updatedAt, ...rest }) => rest);
    
    await Skill.insertMany(cleanSkills);
    
    return NextResponse.json({ success: true, count: cleanSkills.length });
  } catch (error) {
    console.error('Failed to save skills to DB:', error);
    return NextResponse.json(
      { error: 'Không thể đồng bộ dữ liệu vào cơ sở dữ liệu' },
      { status: 500 }
    );
  }
}
