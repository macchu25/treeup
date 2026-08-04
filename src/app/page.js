'use client';

import React, { useState, useEffect } from 'react';
import LeftPanel from '@/components/LeftPanel';
import MiddlePanel from '@/components/MiddlePanel';
import RightPanel from '@/components/RightPanel';
import JsonModal from '@/components/JsonModal';

const INITIAL_SKILLS = [
  {
    id: '1',
    title: 'Ngưng Tụ Trấn Linh Trụ',
    description: 'Tạo một tháp phòng ngự tập trung linh lực bắn ra các luồng linh khí công kích kẻ địch lân cận.',
    spiritCost: 15,
    stoneCosts: { blue: 15, red: 0, gold: 0 },
    maxLevel: 5,
    levelEffects: [
      '+100 Sát thương cơ bản',
      '+150 Sát thương, +10% tốc đánh',
      '+200 Sát thương, Tầm bắn +1',
      '+250 Sát thương, giảm 15% hồi chiêu',
      'Triệu hồi tối đa 2 Trấn Linh Trụ đồng thời'
    ],
    levelReqs: [1, 5, 10, 15, 20],
    prerequisiteId: null,
    prerequisiteLevel: null,
    tier: 1,
    icon: '🏰',
  },
  {
    id: '2',
    title: 'Cổ Trận Sát Thương',
    description: 'Kích hoạt trận pháp thượng cổ giúp tăng sát thương chí mạng cho tất cả Trấn Linh Trụ trong tầm hoạt động.',
    spiritCost: 20,
    stoneCosts: { blue: 20, red: 5, gold: 0 },
    maxLevel: 3,
    levelEffects: [
      '+20% Sát thương chí mạng',
      '+40% Sát thương chí mạng, +5% tỉ lệ chí mạng',
      '+60% Sát thương chí mạng, Trấn Linh Trụ có 15% cơ hội bắn tia sét lan'
    ],
    levelReqs: [5, 10, 15],
    prerequisiteId: '1',
    prerequisiteLevel: 2,
    tier: 2,
    icon: '🌸',
  },
  {
    id: '3',
    title: 'Phú Cường Linh Thạch',
    description: 'Mỗi khi tiêu diệt một con yêu thú, trận địa sẽ thu về nhiều hơn Linh Thạch tích lũy để tăng cường sức mạnh.',
    spiritCost: 25,
    stoneCosts: { blue: 25, red: 0, gold: 3 },
    maxLevel: 5,
    levelEffects: [
      '+10% Linh Thạch nhận thêm',
      '+20% Linh Thạch nhận thêm',
      '+30% Linh Thạch nhận thêm',
      '+40% Linh Thạch nhận thêm',
      '+50% Linh Thạch nhận thêm, nhận ngay 50 Linh thạch khởi đầu trận'
    ],
    levelReqs: [1, 8, 15, 22, 30],
    prerequisiteId: null,
    prerequisiteLevel: null,
    tier: 1,
    icon: '💎',
  },
  {
    id: '4',
    title: 'Vô Kiếm Sát Trận',
    description: 'Triệu hồi hàng vạn thanh kiếm khí lượn vòng, quét sạch tất cả yêu thú lọt vào phạm vi phòng thủ tối thượng.',
    spiritCost: 30,
    stoneCosts: { blue: 30, red: 10, gold: 5 },
    maxLevel: 1,
    levelEffects: [
      'Gây 1500 sát thương diện rộng toàn bản đồ, làm choáng yêu thú trong 2 giây'
    ],
    levelReqs: [15],
    prerequisiteId: '2',
    prerequisiteLevel: 1,
    tier: 3,
    icon: '⚔️',
  },
  {
    id: '5',
    title: 'U Minh Chướng Khí',
    description: 'Phủ sương mù độc địa làm chậm tốc độ di chuyển và giảm phòng ngự của yêu quái đi vào trận pháp.',
    spiritCost: 18,
    stoneCosts: { blue: 18, red: 8, gold: 0 },
    maxLevel: 3,
    levelEffects: [
      'Làm chậm 30% tốc độ di chuyển của yêu thú',
      'Làm chậm 40% tốc độ, giảm 10 giáp phép yêu thú',
      'Làm chậm 50% tốc độ, giảm 20 giáp phép, quái bị dính độc mất 2% HP mỗi giây'
    ],
    levelReqs: [8, 12, 18],
    prerequisiteId: '1',
    prerequisiteLevel: 3,
    tier: 2,
    icon: '💨',
  },
  {
    id: '6',
    title: 'Ngũ Hành Linh Mạch',
    description: 'Khai thông linh mạch ngũ hành giúp tăng tốc độ đánh và hồi phục năng lượng cho toàn bộ phòng tuyến.',
    spiritCost: 35,
    stoneCosts: { blue: 35, red: 0, gold: 8 },
    maxLevel: 5,
    levelEffects: [
      '+25% Tốc độ đánh & hồi phục năng lượng',
      '+30% Tốc độ đánh & hồi phục năng lượng',
      '+35% Tốc độ đánh & hồi phục năng lượng',
      '+40% Tốc độ đánh & hồi phục năng lượng',
      '+50% Tốc độ đánh, giảm 10% giá triệu hồi trụ phòng thủ'
    ],
    levelReqs: [10, 15, 20, 25, 30],
    prerequisiteId: '3',
    prerequisiteLevel: 2,
    tier: 2,
    icon: '🌀',
  }
];

export default function Home() {
  const [skills, setSkills] = useState([]);
  const [selectedSkillId, setSelectedSkillId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('export');
  const [dbLoading, setDbLoading] = useState(true);
  const [dbSaving, setDbSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  // Mobile tab navigation: 'tree' | 'diagram' | 'form'
  const [activeTab, setActiveTab] = useState('diagram');

  const showStatus = (type, text) => {
    setStatusMessage({ type, text });
    setTimeout(() => {
      setStatusMessage({ type: '', text: '' });
    }, 4000);
  };

  // Load initial data from DB on mount
  useEffect(() => {
    async function fetchSkills() {
      try {
        setDbLoading(true);
        const res = await fetch('/api/skills');
        if (!res.ok) {
          throw new Error('Lỗi phản hồi từ API');
        }
        const data = await res.json();
        setSkills(data);
        if (data.length > 0) {
          setSelectedSkillId(data[0].id);
        }
      } catch (err) {
        console.error('Lỗi tải linh kỹ:', err);
        setSkills(INITIAL_SKILLS);
        setSelectedSkillId(INITIAL_SKILLS[0].id);
        showStatus('error', 'Lỗi kết nối cơ sở dữ liệu. Đã tải dữ liệu mẫu tạm thời.');
      } finally {
        setDbLoading(false);
      }
    }

    fetchSkills();
  }, []);

  // Save skills list to MongoDB
  const handleSaveToDB = async () => {
    try {
      setDbSaving(true);
      showStatus('info', 'Đang đồng bộ linh mạch vào cơ sở dữ liệu...');
      
      const res = await fetch('/api/skills', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(skills)
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Lỗi lưu dữ liệu');
      }
      
      showStatus('success', 'Đồng bộ Thiên Thư vào cơ sở dữ liệu thành công!');
    } catch (err) {
      console.error('Lỗi lưu linh kỹ:', err);
      showStatus('error', `Lỗi đồng bộ: ${err.message}`);
    } finally {
      setDbSaving(false);
    }
  };

  // Wrapper for skill selection: auto-switch to 'form' panel on mobile
  const handleSelectSkill = (id) => {
    setSelectedSkillId(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setActiveTab('form');
    }
  };

  // Update a single skill's properties
  const handleUpdateSkill = (updatedSkill) => {
    setSkills(prev => prev.map(s => s.id === updatedSkill.id ? updatedSkill : s));
  };

  // Add a new skill
  const handleAddSkill = (parentId = null) => {
    const newId = `skill_${Date.now()}`;
    let tier = 1;
    let title = 'Linh Kỹ Mới';

    if (parentId) {
      const parent = skills.find(s => s.id === parentId);
      if (parent) {
        tier = Math.min(8, (Number(parent.tier) || 1) + 1);
        title = `Phụ Thuộc ${parent.icon || '✨'}`;
      }
    }

    const newSkill = {
      id: newId,
      title,
      description: 'Nhập mô tả tác dụng của linh kỹ tại đây...',
      spiritCost: 10,
      stoneCosts: { blue: 10, red: 0, gold: 0 },
      maxLevel: 5,
      levelEffects: [
        'Cộng thêm hiệu quả cấp 1',
        'Cộng thêm hiệu quả cấp 2',
        'Cộng thêm hiệu quả cấp 3',
        'Cộng thêm hiệu quả cấp 4',
        'Cộng thêm hiệu quả cấp 5'
      ],
      levelReqs: [1, 2, 3, 4, 5],
      prerequisiteId: parentId,
      prerequisiteLevel: parentId ? 1 : null,
      tier,
      icon: '✨'
    };

    setSkills(prev => [...prev, newSkill]);
    setSelectedSkillId(newId);
  };

  // Clone/Duplicate a skill
  const handleCloneSkill = (id) => {
    const original = skills.find(s => s.id === id);
    if (!original) return;

    const newId = `skill_${Date.now()}`;
    const clonedSkill = {
      ...original,
      id: newId,
      title: `${original.title} (Sao chép)`,
    };

    setSkills(prev => [...prev, clonedSkill]);
    setSelectedSkillId(newId);
  };

  // Delete a skill
  const handleDeleteSkill = (id) => {
    // Delete the skill
    setSkills(prev => {
      // Find children that have this deleted skill as prerequisite and reset their prerequisiteId to null
      return prev
        .filter(s => s.id !== id)
        .map(s => s.prerequisiteId === id ? { ...s, prerequisiteId: null } : s);
    });
    
    // Select another remaining skill if possible
    const remaining = skills.filter(s => s.id !== id);
    if (remaining.length > 0) {
      setSelectedSkillId(remaining[0].id);
    } else {
      setSelectedSkillId(null);
    }
  };

  // Import JSON list
  const handleImportJSON = (importedSkills) => {
    setSkills(importedSkills);
    if (importedSkills.length > 0) {
      setSelectedSkillId(importedSkills[0].id);
    } else {
      setSelectedSkillId(null);
    }
  };

  // Reset to default mock data
  const handleResetToDefault = () => {
    if (window.confirm('Bạn có chắc muốn khôi phục về Cây Nâng Cấp mẫu ban đầu? Toàn bộ thiết kế hiện tại sẽ bị xóa.')) {
      setSkills(INITIAL_SKILLS);
      setSelectedSkillId(INITIAL_SKILLS[0].id);
    }
  };

  const openExportModal = () => {
    setModalMode('export');
    setModalOpen(true);
  };

  const openImportModal = () => {
    setModalMode('import');
    setModalOpen(true);
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-[#120626] text-purple-100 overflow-hidden font-sans p-2 sm:p-3 lg:p-4 gap-2 sm:gap-3 lg:gap-4">
      {/* Fullscreen Loader on mount */}
      {dbLoading && (
        <div className="fixed inset-0 bg-[#0d041c]/95 z-50 flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 rounded-full border-t-2 border-r-2 border-[#ffd700] animate-spin shadow-[0_0_15px_var(--gold-glow)]"></div>
          <p className="text-sm font-cinzel text-[#ffd700] text-gold-glow animate-pulse tracking-widest font-bold">
            Đang Quán Thông Linh Kinh...
          </p>
          <p className="text-xs text-purple-400 font-sans italic">
            Tải cấu trúc Cây Nâng Cấp từ Cửu Thiên Môn
          </p>
        </div>
      )}

      {/* Floating Status Notification */}
      {statusMessage.text && (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl border backdrop-blur-md shadow-2xl flex items-center gap-2 animate-bounce ${
          statusMessage.type === 'success'
            ? 'bg-green-950/85 border-green-500/50 text-green-300 shadow-green-950/50'
            : statusMessage.type === 'error'
              ? 'bg-red-950/85 border-red-500/50 text-red-300 shadow-red-950/50'
              : 'bg-blue-950/85 border-blue-500/50 text-blue-300 shadow-blue-950/50'
        }`}>
          <span>{statusMessage.type === 'success' ? '✅' : statusMessage.type === 'error' ? '⚠️' : '🔮'}</span>
          <span className="text-xs font-semibold tracking-wide font-sans">{statusMessage.text}</span>
        </div>
      )}

      {/* SEO Heading - hidden from view but present for outline hierarchy */}
      <h1 className="sr-only">Thiên Cơ Bảng - Thiết Kế & Phác Thảo Cây Nâng Cấp Tower Defense Tiên Hiệp</h1>

      {/* Main Header */}
      <header className="w-full glass-panel border-purple-900/60 rounded-xl px-3 lg:px-6 py-2.5 lg:py-4 flex items-center justify-between gap-2 lg:gap-3 select-none shrink-0 bg-purple-950/20">
        <div className="flex items-center gap-2.5 lg:gap-3 min-w-0">
          <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-gradient-to-br from-[#ffd700] to-amber-600 flex items-center justify-center text-lg lg:text-2xl shadow-[0_0_12px_var(--gold-glow)] shrink-0">
            🏮
          </div>
          <div className="min-w-0">
            <div className="text-sm lg:text-xl font-bold font-cinzel text-[#ffd700] text-gold-glow tracking-widest leading-none flex items-center gap-2">
              <span>THIÊN CƠ BẢNG</span>
              <span className="hidden sm:inline text-xs font-sans font-medium px-2 py-0.5 bg-purple-900/50 text-[#ffd700]/70 border border-[#ffd700]/10 rounded-full">Bản Thử Nghiệm</span>
            </div>
            <p className="hidden md:block text-[11px] text-purple-400 font-sans tracking-wide mt-1">
              Phần mềm thiết kế sơ đồ Cây Nâng Cấp Linh Kỹ - TD Tiên Hiệp
            </p>
          </div>
        </div>

        {/* Global Toolbar buttons */}
        <div className="flex items-center gap-1 lg:gap-2.5 shrink-0">
          <button
            id="btn-save-db"
            onClick={handleSaveToDB}
            disabled={dbSaving}
            className={`flex items-center gap-1 lg:gap-1.5 px-2 lg:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 shadow cursor-pointer ${
              dbSaving
                ? 'bg-amber-900/30 border-amber-950 text-amber-600 cursor-not-allowed'
                : 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 border border-[#ffd700]/30 hover:border-[#ffd700]/50 text-black font-bold shadow-[0_0_8px_var(--gold-glow)]'
            }`}
          >
            <span>💾</span> <span className="hidden sm:inline">{dbSaving ? 'Đang Lưu...' : 'Lưu Thiên Thư'}</span>
          </button>

          <div className="w-[1px] h-5 bg-purple-950/60 self-center hidden sm:block"></div>

          <button
            id="btn-import-json"
            onClick={openImportModal}
            className="flex items-center gap-1 lg:gap-1.5 px-2 lg:px-3 py-1.5 bg-purple-900/40 hover:bg-purple-800/50 border border-purple-700/30 hover:border-purple-500 rounded-lg text-xs font-semibold text-purple-200 hover:text-white transition-all duration-200 cursor-pointer shadow"
          >
            <span>📥</span> <span className="hidden sm:inline">Nhập JSON</span>
          </button>
          
          <button
            id="btn-export-json"
            onClick={openExportModal}
            className="flex items-center gap-1 lg:gap-1.5 px-2 lg:px-3 py-1.5 bg-purple-900/40 hover:bg-purple-800/50 border border-purple-700/30 hover:border-purple-500 rounded-lg text-xs font-semibold text-purple-200 hover:text-white transition-all duration-200 cursor-pointer shadow"
          >
            <span>📤</span> <span className="hidden sm:inline">Xuất JSON</span>
          </button>

          <div className="w-[1px] h-5 bg-purple-950/60 self-center hidden sm:block"></div>

          <button
            id="btn-reset-default"
            onClick={handleResetToDefault}
            className="flex items-center gap-1 lg:gap-1.5 px-2 lg:px-3 py-1.5 bg-gradient-to-r from-red-950/40 to-rose-950/40 hover:from-red-900/40 hover:to-rose-900/40 border border-red-500/20 hover:border-red-500/40 rounded-lg text-xs font-semibold text-red-300 hover:text-red-200 transition-all duration-200 cursor-pointer shadow"
          >
            <span>🔄</span> <span className="hidden sm:inline">Đặt Lại Mẫu</span>
          </button>
        </div>
      </header>

      {/* Main Content Workspace Layout */}
      <section className="flex-1 flex gap-3 lg:gap-4 min-h-0 w-full overflow-hidden">

        {/* Left Side: Tree View — always visible on lg+, controlled by tab on mobile */}
        <div className={`${
          activeTab === 'tree' ? 'flex' : 'hidden'
        } lg:flex flex-col h-full w-full lg:w-auto`}>
          <LeftPanel
            skills={skills}
            selectedSkillId={selectedSkillId}
            onSelectSkill={handleSelectSkill}
            onAddSkill={handleAddSkill}
            onCloneSkill={handleCloneSkill}
            onDeleteSkill={handleDeleteSkill}
          />
        </div>

        {/* Middle: Visual Diagram — always visible on lg+, controlled by tab on mobile */}
        <div className={`${
          activeTab === 'diagram' ? 'flex' : 'hidden'
        } lg:flex flex-1 flex-col h-full min-w-0`}>
          <MiddlePanel
            skills={skills}
            selectedSkillId={selectedSkillId}
            onSelectSkill={handleSelectSkill}
            activeTab={activeTab}
          />
        </div>

        {/* Right Side: Form Editor — always visible on lg+, controlled by tab on mobile */}
        <div className={`${
          activeTab === 'form' ? 'flex' : 'hidden'
        } lg:flex flex-col h-full w-full lg:w-auto`}>
          <RightPanel
            skills={skills}
            selectedSkillId={selectedSkillId}
            onUpdateSkill={handleUpdateSkill}
            onBack={() => setActiveTab('diagram')}
          />
        </div>

      </section>

      {/* Mobile Bottom Navigation Bar — hidden on lg+ */}
      <nav className="lg:hidden shrink-0 glass-panel border-purple-900/60 rounded-xl overflow-hidden bg-[#0d041c]/90 backdrop-blur-md shadow-2xl z-30">
        <div className="grid grid-cols-3">
          {[
            { key: 'tree',    icon: '📜', label: 'Danh Sách' },
            { key: 'diagram', icon: '🗺️',  label: 'Sơ Đồ Cây' },
            { key: 'form',    icon: '🛠️', label: 'Thông Số'  },
          ].map(({ key, icon, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-semibold transition-all duration-200 cursor-pointer select-none border-r last:border-r-0 border-purple-900/40 ${
                activeTab === key
                  ? 'bg-purple-900/70 text-[#ffd700]'
                  : 'bg-transparent text-purple-300 hover:text-purple-100 hover:bg-purple-900/20'
              }`}
            >
              <span className="text-lg">{icon}</span>
              <span className="tracking-wide text-[11px] font-sans">{label}</span>
              {activeTab === key && (
                <span className="w-8 h-0.5 bg-[#ffd700] rounded-full shadow-[0_0_6px_var(--gold-glow)]"></span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* JSON Import/Export Modal Overlay */}
      <JsonModal
        isOpen={modalOpen}
        mode={modalMode}
        onClose={() => setModalOpen(false)}
        skills={skills}
        onImport={handleImportJSON}
      />
    </div>
  );
}
