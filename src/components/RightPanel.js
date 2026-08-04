import React from 'react';

// Helper function to find all descendant IDs of a skill to prevent circular dependencies
function getDescendantIds(skillId, skills) {
  const descendants = [];
  const checkChildren = (id) => {
    skills.forEach(s => {
      if (s.prerequisiteId === id) {
        descendants.push(s.id);
        checkChildren(s.id);
      }
    });
  };
  checkChildren(skillId);
  return descendants;
}

const EMOJI_PRESETS = [
  '🏰', '🌸', '💎', '⚔️', '🌀', '💨', '🔥', '⚡', 
  '🛡️', '🏹', '🧪', '🔮', '📜', '🏮', '🐲', '🦊', 
  '🌲', '⛰️', '🌊', '🌾', '🌟', '💥', '💀', '🍀'
];

export default function RightPanel({ skills, selectedSkillId, onUpdateSkill, onBack }) {
  const selectedSkill = skills.find(s => s.id === selectedSkillId);

  if (!selectedSkill) {
    return (
      <aside className="w-full lg:w-80 flex flex-col h-full glass-panel border-purple-900/60 rounded-xl justify-center items-center p-6 text-center select-none relative">
        {onBack && (
          <button
            onClick={onBack}
            className="lg:hidden absolute top-3 left-3 flex items-center gap-1 px-3 py-1.5 bg-purple-900/60 hover:bg-purple-800 border border-purple-500/40 text-[#ffd700] rounded-lg text-xs font-semibold cursor-pointer shadow"
          >
            <span>←</span> Quay lại sơ đồ
          </button>
        )}
        <div className="w-20 h-20 rounded-full bg-purple-950/40 border border-purple-800/40 flex items-center justify-center text-4xl mb-4 animate-pulse">
          🏮
        </div>
        <h2 className="text-[#ffd700] font-cinzel font-bold text-base tracking-wide text-gold-glow">
          THẦN BÍ PHÁC THẢO
        </h2>
        <p className="text-xs text-purple-400 mt-2 max-w-[220px] leading-relaxed">
          Hãy chọn một Linh Kỹ từ Cây Thư Mục hoặc Sơ Đồ Cây ở giữa để quán thông và điều chỉnh thông số vi diệu.
        </p>
      </aside>
    );
  }

  // Get invalid parents to avoid circular dependencies (exclude self and any child node down the chain)
  const descendants = getDescendantIds(selectedSkill.id, skills);
  const invalidPrerequisiteIds = [selectedSkill.id, ...descendants];
  
  const eligiblePrerequisites = skills.filter(s => !invalidPrerequisiteIds.includes(s.id));

  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiError, setAiError] = React.useState('');

  const handleAiSuggest = async () => {
    if (!selectedSkill.description?.trim()) return;
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/suggest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          description: selectedSkill.description
        })
      });
      
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Lỗi phản hồi API');
      }
      
      const data = await res.json();
      if (data.title) {
        onUpdateSkill({
          ...selectedSkill,
          title: data.title,
          icon: data.icon || selectedSkill.icon
        });
      }
    } catch (err) {
      console.error('Lỗi gọi gợi ý AI:', err);
      setAiError(err.message || 'Không thể lấy gợi ý');
      setTimeout(() => setAiError(''), 4000);
    } finally {
      setAiLoading(false);
    }
  };

  const [showPrompt, setShowPrompt] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    setShowPrompt(false);
    setCopied(false);
  }, [selectedSkillId]);

  const prereq = selectedSkill.prerequisiteId 
    ? skills.find(s => s.id === selectedSkill.prerequisiteId) 
    : null;
  const prereqText = prereq 
    ? `${prereq.icon || ''} ${prereq.title} (Yêu cầu đạt tối thiểu Cấp ${selectedSkill.prerequisiteLevel || 1})`
    : 'Không có (Kỹ năng gốc)';

  const levelEffectsText = (selectedSkill.levelEffects || [])
    .map((eff, i) => {
      const reqVal = selectedSkill.levelReqs?.[i] !== undefined ? selectedSkill.levelReqs[i] : (i + 1);
      return `  + Cấp ${i + 1}: ${eff} (Yêu cầu cấp ${reqVal})`;
    })
    .join('\n');

  const stoneCostsText = (() => {
    const sc = selectedSkill.stoneCosts || {};
    const parts = [];
    if (sc.blue)  parts.push(`💎 ${sc.blue} Linh Thạch (Xanh)`);
    if (sc.red)   parts.push(`🔴 ${sc.red} Hoả Linh Thạch (Đỏ)`);
    if (sc.gold)  parts.push(`🟡 ${sc.gold} Kim Linh Thạch (Vàng)`);
    return parts.length ? parts.join(' + ') : `${selectedSkill.spiritCost || 0} Linh Thạch`;
  })();

  const generatedPrompt = `Hãy lập trình chức năng kỹ năng phòng ngự Tower Defense Tiên Hiệp với thông số phác thảo sau:
- Tên Linh Kỹ: ${selectedSkill.title} ${selectedSkill.icon || ''}
- Mô Tả Kỹ Năng: ${selectedSkill.description || 'Chưa có mô tả.'}
- Cấp Tối Đa: ${selectedSkill.maxLevel} cấp
- Chi tiết hiệu quả nâng cấp từng cấp độ:
${levelEffectsText || '  (Chưa thiết lập hiệu quả từng cấp)'}
- Chi Phí Nâng Cấp: ${stoneCostsText}
- Yêu Cầu Điều Kiện Tiền Đề: ${prereqText}
`;

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      console.error('Cannot copy prompt:', err);
    }
  };

  const handleChange = (field, value) => {
    let parsedValue = value;
    if (field === 'spiritCost' || field === 'maxLevel' || field === 'tier' || field === 'prerequisiteLevel') {
      parsedValue = value === '' ? '' : Math.max(1, Number(value));
    }
    
    const updated = {
      ...selectedSkill,
      [field]: parsedValue
    };

    if (field === 'maxLevel') {
      const newMax = parsedValue;
      if (newMax !== '') {
        // Resize effects
        const currentEffects = selectedSkill.levelEffects || [];
        let newEffects = [...currentEffects];
        if (newEffects.length < newMax) {
          for (let i = newEffects.length; i < newMax; i++) {
            newEffects.push(`Hiệu quả cộng thêm cấp ${i + 1}`);
          }
        } else if (newEffects.length > newMax) {
          newEffects = newEffects.slice(0, newMax);
        }
        updated.levelEffects = newEffects;

        // Resize requirements
        const currentReqs = selectedSkill.levelReqs || [];
        let newReqs = [...currentReqs];
        if (newReqs.length < newMax) {
          for (let i = newReqs.length; i < newMax; i++) {
            newReqs.push(i + 1);
          }
        } else if (newReqs.length > newMax) {
          newReqs = newReqs.slice(0, newMax);
        }
        updated.levelReqs = newReqs;
      }
    }

    if (field === 'prerequisiteId') {
      if (!value) {
        updated.prerequisiteLevel = null;
      } else if (selectedSkill.prerequisiteLevel === null || selectedSkill.prerequisiteLevel === undefined) {
        updated.prerequisiteLevel = 1;
      }
    }
    
    onUpdateSkill(updated);
  };

  return (
    <aside className="w-full lg:w-80 flex flex-col h-full glass-panel border-purple-900/60 rounded-xl overflow-hidden">
      {/* Form Header */}
      <div className="p-3 lg:p-4 border-b border-purple-900/60 bg-purple-950/40 flex items-center justify-between gap-2 shrink-0">
        <h2 className="text-[#ffd700] font-cinzel font-bold text-base lg:text-lg tracking-wider flex items-center gap-2 truncate">
          <span>🛠️</span> <span className="truncate">ĐIỀU CHỈNH LINH KỸ</span>
        </h2>
        {onBack && (
          <button
            onClick={onBack}
            className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-900 to-indigo-900 hover:from-purple-800 hover:to-indigo-800 border border-[#ffd700]/40 text-[#ffd700] rounded-lg text-xs font-bold shrink-0 cursor-pointer shadow-[0_0_8px_rgba(255,215,0,0.3)] transition-all"
          >
            <span>←</span> Quay lại sơ đồ
          </button>
        )}
      </div>

      {/* Form Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Title */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="input-title" className="text-xs font-semibold tracking-wider text-purple-300">
            Tên Nâng Cấp
          </label>
          <input
            id="input-title"
            type="text"
            value={selectedSkill.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="VD: Cổ Trận Sát Thương..."
            className="form-input text-xs w-full font-medium"
          />
        </div>

        {/* Icon & Emojis */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="input-icon" className="text-xs font-semibold tracking-wider text-purple-300">
            Biểu Tượng (Icon Emoji)
          </label>
          <div className="flex gap-2">
            <input
              id="input-icon"
              type="text"
              maxLength="5"
              value={selectedSkill.icon || ''}
              onChange={(e) => handleChange('icon', e.target.value)}
              placeholder="✨"
              className="form-input text-center text-sm w-12 font-bold focus:border-[#ffd700]"
            />
            <span className="text-[10px] text-purple-400 self-center font-sans">
              Chọn nhanh hoặc gõ trực tiếp
            </span>
          </div>
          {/* Quick presets */}
          <div className="grid grid-cols-8 gap-1.5 mt-1 p-2 bg-purple-950/40 rounded-lg border border-purple-900/40">
            {EMOJI_PRESETS.map((emoji) => (
              <button
                key={emoji}
                id={`emoji-preset-${emoji}`}
                type="button"
                onClick={() => handleChange('icon', emoji)}
                className={`text-base p-1 hover:bg-purple-900/60 rounded cursor-pointer transition-colors duration-150 ${
                  selectedSkill.icon === emoji ? 'bg-purple-800/80 border border-[#ffd700]/50' : 'border border-transparent'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Tier Row */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="input-tier" className="text-xs font-semibold tracking-wider text-purple-300">
            Tầng Hàng Cây
          </label>
          <select
            id="input-tier"
            value={selectedSkill.tier || 1}
            onChange={(e) => handleChange('tier', e.target.value)}
            className="form-input text-xs bg-[#0d041c] cursor-pointer"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map(t => (
              <option key={t} value={t} className="bg-[#0d041c] text-white">Tầng {t}</option>
            ))}
          </select>
        </div>

        {/* Stone Costs */}
        <div className="flex flex-col gap-2 p-3 bg-purple-950/30 rounded-lg border border-purple-900/40">
          <label className="text-xs font-semibold tracking-wider text-purple-300">Chi Phí Linh Thạch</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: 'blue', label: 'Linh Thạch',       emoji: '💎', color: 'text-blue-300',   border: 'border-blue-500/30',   bg: 'bg-blue-950/30'  },
              { key: 'red',  label: 'Hoả Linh Thạch', emoji: '🔴', color: 'text-red-300',    border: 'border-red-500/30',    bg: 'bg-red-950/30'   },
              { key: 'gold', label: 'Kim Linh Thạch', emoji: '🟡', color: 'text-yellow-300', border: 'border-yellow-500/30', bg: 'bg-yellow-950/30' },
            ].map(({ key, label, emoji, color, border, bg }) => (
              <div key={key} className={`flex flex-col gap-1 p-2 rounded-lg border ${border} ${bg}`}>
                <span className={`text-[10px] font-semibold font-sans text-center ${color} leading-tight`}>
                  {emoji}<br/>{label}
                </span>
                <input
                  id={`input-stone-${key}`}
                  type="number"
                  min="0"
                  value={(selectedSkill.stoneCosts?.[key] ?? 0) === 0 ? 0 : (selectedSkill.stoneCosts?.[key] || 0)}
                  onChange={(e) => {
                    const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                    const newStoneCosts = { blue: 0, red: 0, gold: 0, ...(selectedSkill.stoneCosts || {}) };
                    newStoneCosts[key] = val;
                    handleChange('stoneCosts', newStoneCosts);
                  }}
                  className={`form-input text-[11px] py-1 px-1 text-center w-full focus:border-[#ffd700]`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Max Level */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="input-max-level" className="text-xs font-semibold tracking-wider text-purple-300">
            Cấp Tối Đa
          </label>
          <input
            id="input-max-level"
            type="number"
            min="1"
            max="99"
            value={selectedSkill.maxLevel === '' ? '' : selectedSkill.maxLevel}
            onChange={(e) => handleChange('maxLevel', e.target.value)}
            className="form-input text-xs w-full"
          />
        </div>

        {/* Level Effects list */}
        <div className="flex flex-col gap-2 p-3 bg-purple-950/30 rounded-lg border border-purple-900/40">
          <label className="text-xs font-semibold tracking-wider text-purple-300">
            Hiệu Quả Từng Cấp
          </label>
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {(selectedSkill.levelEffects || []).map((effect, idx) => {
              const reqVal = selectedSkill.levelReqs?.[idx] !== undefined ? selectedSkill.levelReqs[idx] : (idx + 1);
              return (
                <div key={idx} className="flex flex-col gap-1 p-2 bg-purple-900/10 rounded border border-purple-900/20">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-amber-400 font-mono font-semibold">CẤP {idx + 1}</span>
                  </div>
                  <div className="flex gap-2">
                    {/* Effect Text */}
                    <div className="flex-1 flex flex-col gap-0.5">
                      <span className="text-[9px] text-purple-400 font-sans">Hiệu quả</span>
                      <input
                        type="text"
                        value={effect}
                        onChange={(e) => {
                          const newEffects = [...(selectedSkill.levelEffects || [])];
                          newEffects[idx] = e.target.value;
                          handleChange('levelEffects', newEffects);
                        }}
                        placeholder={`Hiệu quả cấp ${idx + 1}...`}
                        className="form-input text-[10px] py-1 px-1.5 focus:border-[#ffd700] w-full"
                      />
                    </div>
                    {/* Level Requirement */}
                    <div className="w-16 flex flex-col gap-0.5">
                      <span className="text-[9px] text-purple-400 font-sans">Cấp mở</span>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={reqVal}
                        onChange={(e) => {
                          const newReqs = [...(selectedSkill.levelReqs || [])];
                          while (newReqs.length < selectedSkill.maxLevel) {
                            newReqs.push(newReqs.length + 1);
                          }
                          newReqs[idx] = e.target.value === '' ? '' : Math.max(1, Number(e.target.value));
                          handleChange('levelReqs', newReqs);
                        }}
                        placeholder={`${idx + 1}`}
                        className="form-input text-[10px] py-1 px-1 focus:border-[#ffd700] text-center w-full"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Prerequisite Requirement */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="input-prerequisite" className="text-xs font-semibold tracking-wider text-purple-300">
            Yêu Cầu Tiền Đề
          </label>
          <select
            id="input-prerequisite"
            value={selectedSkill.prerequisiteId || ''}
            onChange={(e) => handleChange('prerequisiteId', e.target.value || null)}
            className="form-input text-xs bg-[#0d041c] w-full cursor-pointer"
          >
            <option value="" className="bg-[#0d041c] text-purple-400">Không có (Gốc sơ đồ)</option>
            {eligiblePrerequisites.map(s => (
              <option key={s.id} value={s.id} className="bg-[#0d041c] text-white">
                {s.icon} {s.title} (Tầng {s.tier})
              </option>
            ))}
          </select>
          {descendants.length > 0 && (
            <p className="text-[10px] text-purple-400 italic">
              * Loại trừ {descendants.length} linh kỹ phụ thuộc để tránh lặp vòng.
            </p>
          )}
        </div>

        {/* Prerequisite Level Requirement */}
        {selectedSkill.prerequisiteId && (
          <div className="flex flex-col gap-1.5 p-3 bg-purple-950/30 rounded-lg border border-purple-900/40">
            <label htmlFor="input-prerequisite-level" className="text-xs font-semibold tracking-wider text-purple-300 flex justify-between">
              <span>Cấp Tiền Đề Yêu Cầu</span>
              <span className="text-amber-400 text-[10px]">Tối thiểu để mở khóa</span>
            </label>
            <input
              id="input-prerequisite-level"
              type="number"
              min="1"
              max="99"
              value={selectedSkill.prerequisiteLevel === null || selectedSkill.prerequisiteLevel === undefined ? '' : selectedSkill.prerequisiteLevel}
              onChange={(e) => handleChange('prerequisiteLevel', e.target.value)}
              className="form-input text-xs w-full focus:border-[#ffd700]"
              placeholder="Nhập cấp độ yêu cầu..."
            />
          </div>
        )}

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <label htmlFor="input-description" className="text-xs font-semibold tracking-wider text-purple-300">
              Mô Tả Kỹ Năng
            </label>
            <button
              type="button"
              onClick={handleAiSuggest}
              disabled={aiLoading || !selectedSkill.description?.trim()}
              className={`text-[9px] px-2 py-0.5 rounded border transition-all duration-200 flex items-center gap-1 cursor-pointer select-none ${
                aiLoading 
                  ? 'bg-purple-950 text-purple-500 border-purple-950 cursor-not-allowed'
                  : selectedSkill.description?.trim()
                    ? 'bg-purple-900/50 hover:bg-[#ffd700] hover:text-black border-purple-500/30 hover:border-[#ffd700] text-purple-200 font-semibold shadow shadow-purple-900'
                    : 'bg-purple-950/20 text-purple-600 border-purple-950/40 cursor-not-allowed'
              }`}
            >
              <span>{aiLoading ? '🔮 Đang nghĩ...' : '✨ AI Đặt Tên & Icon'}</span>
            </button>
          </div>
          <textarea
            id="input-description"
            rows="4"
            value={selectedSkill.description || ''}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Nhập tác dụng chi tiết của kỹ năng..."
            className="form-input text-xs w-full resize-none leading-relaxed"
          ></textarea>
          {aiError && (
            <p className="text-[10px] text-red-400 font-sans mt-0.5">
              ⚠️ {aiError}
            </p>
          )}
        </div>

        {/* Generate Prompt Section */}
        <div className="flex flex-col border-t border-purple-900/30 pt-3">
          <button
            type="button"
            onClick={() => setShowPrompt(!showPrompt)}
            className="w-full py-2 px-3 rounded-lg border border-purple-500/20 hover:border-purple-400/50 bg-purple-950/40 text-purple-250 hover:text-white transition-all duration-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-md select-none"
          >
            <span>📋</span> {showPrompt ? 'Ẩn Prompt Lập Trình' : 'Tạo Prompt Lập Trình'}
          </button>

          {showPrompt && (
            <div className="flex flex-col gap-2 p-3 bg-[#0d041c]/50 rounded-lg border border-[#ffd700]/20 animate-fade-in mt-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[9px] text-[#ffd700] font-sans tracking-widest uppercase font-bold">Prompt Lập Trình AI</span>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="text-[10px] text-purple-300 hover:text-[#ffd700] cursor-pointer flex items-center gap-1 font-semibold"
                >
                  <span>{copied ? 'Đã sao chép! ✅' : 'Sao chép 📋'}</span>
                </button>
              </div>
              <textarea
                readOnly
                rows="6"
                value={generatedPrompt}
                className="w-full form-input text-[10px] font-mono bg-black/40 text-purple-200 p-2 border-purple-900/50 leading-relaxed resize-none focus:border-purple-800"
              />
              <p className="text-[9px] text-purple-400 leading-normal font-sans italic">
                * Hãy dán prompt này vào AI Code Agent để lập trình nhanh chức năng này.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Mini Legend Footer */}
      <div className="p-3 bg-purple-950/20 border-t border-purple-900/40 text-[10px] text-purple-400 font-mono text-center">
        Quán thông kinh mạch • Vận chuyển linh khí
      </div>
    </aside>
  );
}
