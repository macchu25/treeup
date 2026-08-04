import React, { useState, useEffect, useRef } from 'react';

export default function MiddlePanel({ skills, selectedSkillId, onSelectSkill, activeTab }) {
  const containerRef = useRef(null);
  const [lines, setLines] = useState([]);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  const maxTier = Math.max(3, ...skills.map(s => Number(s.tier) || 1));
  const tiers = Array.from({ length: maxTier }, (_, i) => i + 1);

  const recalculateLines = () => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const containerRect = container.getBoundingClientRect();
    
    // Set SVG canvas size to match the scrollable content area
    setCanvasSize({
      width: Math.max(container.scrollWidth, containerRect.width),
      height: Math.max(container.scrollHeight, containerRect.height)
    });

    const newLines = [];

    skills.forEach(child => {
      if (!child.prerequisiteId) return;
      const parent = skills.find(s => s.id === child.prerequisiteId);
      if (!parent) return;

      const parentEl = document.getElementById(`skill-card-${parent.id}`);
      const childEl = document.getElementById(`skill-card-${child.id}`);

      if (parentEl && childEl) {
        const parentRect = parentEl.getBoundingClientRect();
        const childRect = childEl.getBoundingClientRect();

        // Calculate coordinates relative to the scrollable container's top-left corner
        const parentX = parentRect.left - containerRect.left + container.scrollLeft + parentRect.width / 2;
        const parentY = parentRect.bottom - containerRect.top + container.scrollTop;

        const childX = childRect.left - containerRect.left + container.scrollLeft + childRect.width / 2;
        const childY = childRect.top - containerRect.top + container.scrollTop;

        const isHighlighted = selectedSkillId === child.id || selectedSkillId === parent.id;

        // Smooth cubic bezier path going downwards
        const controlY1 = parentY + (childY - parentY) * 0.45;
        const controlY2 = parentY + (childY - parentY) * 0.55;
        const path = `M ${parentX} ${parentY} C ${parentX} ${controlY1}, ${childX} ${controlY2}, ${childX} ${childY}`;

        newLines.push({
          id: `${parent.id}-${child.id}`,
          path,
          isHighlighted
        });
      }
    });

    setLines(newLines);
  };

  // Recalculate on changes, activeTab switch, and window resizing
  useEffect(() => {
    recalculateLines();
    
    // Multiple timeouts to ensure dynamic elements have fully rendered and calculated
    const t1 = setTimeout(recalculateLines, 50);
    const t2 = setTimeout(recalculateLines, 200);
    const t3 = setTimeout(recalculateLines, 500);

    window.addEventListener('resize', recalculateLines);
    
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener('resize', recalculateLines);
    };
  }, [skills, selectedSkillId, activeTab]);

  return (
    <main className="flex-1 flex flex-col h-full glass-panel border-purple-900/60 rounded-xl overflow-hidden relative">
      {/* Board Header */}
      <div className="p-3 lg:p-4 border-b border-purple-900/60 bg-purple-950/30 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-[#ffd700] font-cinzel font-bold text-base lg:text-xl tracking-wider text-gold-glow flex items-center gap-2">
            <span>🌌</span> THIÊN CƠ TRẬN PHÁP SƠ ĐỒ
          </h1>
          <p className="text-[10px] lg:text-[11px] text-purple-300 font-sans mt-0.5">
            Trực quan hóa lộ trình tu vi linh kỹ phòng ngự và tương tác liên kết
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-3 text-xs text-purple-300">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-purple-400 inline-block"></span> Liên kết
          </span>
          <span className="flex items-center gap-1.5 text-[#ffd700]">
            <span className="w-3 h-0.5 bg-[#ffd700] inline-block shadow-[0_0_8px_#ffd700]"></span> Đang chọn
          </span>
        </div>
      </div>

      {/* Visual Canvas */}
      <div 
        id="visual-tree-canvas"
        ref={containerRef}
        onScroll={recalculateLines}
        className="flex-1 overflow-auto p-3 sm:p-5 lg:p-8 relative flex flex-col gap-10 lg:gap-16 min-h-[500px]"
      >
        {/* SVG connection paths overlay */}
        <svg 
          id="svg-connections"
          className="absolute top-0 left-0 pointer-events-none z-0 overflow-visible"
          style={{ width: canvasSize.width || '100%', height: canvasSize.height || '100%' }}
        >
          <defs>
            <marker id="arrow-purple" markerWidth="6" markerHeight="6" refX="3" refY="5" orient="auto">
              <polygon points="0,0 3,5 6,0" fill="rgba(216, 180, 254, 0.7)" />
            </marker>
            <marker id="arrow-gold" markerWidth="8" markerHeight="8" refX="4" refY="6" orient="auto">
              <polygon points="0,0 4,6 8,0" fill="#ffd700" className="drop-shadow-[0_0_3px_rgba(255,215,0,0.8)]" />
            </marker>
          </defs>
          
          {lines.map((line) => (
            <path
              key={line.id}
              d={line.path}
              fill="none"
              stroke={line.isHighlighted ? '#ffd700' : 'rgba(216, 180, 254, 0.65)'}
              strokeWidth={line.isHighlighted ? 3.5 : 2.5}
              strokeDasharray={line.isHighlighted ? 'none' : '5 4'}
              className={line.isHighlighted ? 'transition-all duration-300' : ''}
              style={{
                filter: line.isHighlighted 
                  ? 'drop-shadow(0px 0px 6px rgba(255, 215, 0, 0.8))' 
                  : 'drop-shadow(0px 0px 2px rgba(168, 85, 247, 0.4))'
              }}
            />
          ))}
        </svg>

        {/* Skill Card Grid rows by Tier */}
        {tiers.map((tierNum) => {
          const tierSkills = skills.filter(s => (Number(s.tier) || 1) === tierNum);
          
          return (
            <div key={tierNum} className="relative z-10 flex flex-col gap-3 min-w-max">
              {/* Tier Divider Row */}
              <div className="flex items-center gap-4 mb-2">
                <span className="font-cinzel text-xs font-bold tracking-widest text-[#ffd700]/70 bg-purple-950/60 border border-[#ffd700]/20 px-3 py-1 rounded-md shadow-inner flex items-center gap-1.5">
                  <span className="text-[10px] text-amber-500">⚜️</span> TẦNG HÀNG {tierNum}
                </span>
                <div className="flex-1 h-[1px] bg-gradient-to-r from-purple-900/40 via-purple-500/20 to-transparent"></div>
              </div>

              {/* Skills container in this tier — flex-nowrap min-w-max guarantees no vertical wrapping inside tiers */}
              <div className="inline-flex flex-nowrap items-center justify-start sm:justify-center gap-4 lg:gap-8 px-4 lg:pl-12 min-h-[90px] min-w-max">
                {tierSkills.length > 0 ? (
                  tierSkills.map((skill) => {
                    const isSelected = selectedSkillId === skill.id;
                    const prerequisiteSkill = skill.prerequisiteId 
                      ? skills.find(s => s.id === skill.prerequisiteId) 
                      : null;

                    return (
                      <div
                        key={skill.id}
                        id={`skill-card-${skill.id}`}
                        onClick={() => onSelectSkill(skill.id)}
                        className={`w-52 sm:w-60 lg:w-64 glass-panel glass-panel-hover p-3 lg:p-4 rounded-xl cursor-pointer select-none transition-all duration-300 relative ${
                          isSelected ? 'active-glow border-[#ffd700]' : 'border-purple-900/40'
                        }`}
                      >
                        {/* Selected Indicator Corner Ribbon */}
                        {isSelected && (
                          <div className="absolute -top-1.5 -right-1.5 bg-[#ffd700] text-black text-[9px] font-bold px-2 py-0.5 rounded shadow-[0_0_8px_var(--gold-glow)]">
                            ĐANG CHỌN
                          </div>
                        )}

                        <div className="flex items-start gap-3">
                          {/* Emoji Icon Badge */}
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl border transition-all duration-300 ${
                            isSelected 
                              ? 'bg-purple-900/80 border-[#ffd700] shadow-[0_0_8px_var(--gold-glow)]' 
                              : 'bg-purple-950/70 border-purple-800/60'
                          }`}>
                            {skill.icon || '✨'}
                          </div>

                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm truncate tracking-wide text-white font-sans hover:text-[#ffd700] transition-colors duration-150">
                              {skill.title}
                            </h3>
                            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                              {/* Blue Linh Thạch */}
                              {(skill.stoneCosts?.blue || (!skill.stoneCosts && skill.spiritCost)) > 0 && (
                                <span className="text-[10px] text-blue-300 bg-blue-950/50 px-1.5 py-0.5 rounded border border-blue-500/25 font-mono">
                                  💎 {skill.stoneCosts?.blue ?? skill.spiritCost}
                                </span>
                              )}
                              {/* Red Hoả Linh Thạch */}
                              {(skill.stoneCosts?.red || 0) > 0 && (
                                <span className="text-[10px] text-red-300 bg-red-950/50 px-1.5 py-0.5 rounded border border-red-500/25 font-mono">
                                  🔴 {skill.stoneCosts.red}
                                </span>
                              )}
                              {/* Gold Kim Linh Thạch */}
                              {(skill.stoneCosts?.gold || 0) > 0 && (
                                <span className="text-[10px] text-yellow-300 bg-yellow-950/50 px-1.5 py-0.5 rounded border border-yellow-500/25 font-mono">
                                  🟡 {skill.stoneCosts.gold}
                                </span>
                              )}
                              <span className="text-[10px] text-purple-300 bg-purple-950/50 px-1.5 py-0.5 rounded border border-purple-500/10 font-mono">
                                Max: Cấp {skill.maxLevel}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Level Effects listing on card */}
                        {skill.levelEffects && skill.levelEffects.length > 0 && (
                          <div className="mt-3 pt-2 border-t border-purple-900/30">
                            <details className="group cursor-pointer">
                              <summary className="text-[9px] text-purple-400 uppercase tracking-widest hover:text-[#ffd700] flex items-center justify-between select-none">
                                <span>Hiệu quả từng cấp ({skill.maxLevel})</span>
                                <span className="text-[8px] transition-transform duration-200 group-open:rotate-180">▼</span>
                              </summary>
                              <ul className="mt-1.5 space-y-1 pl-1 text-[10px] text-purple-300 font-sans max-h-32 overflow-y-auto">
                                {skill.levelEffects.map((eff, index) => {
                                  const reqVal = skill.levelReqs?.[index] !== undefined ? skill.levelReqs[index] : (index + 1);
                                  return (
                                    <li key={index} className="truncate flex justify-between gap-1" title={`${eff} (Yêu cầu cấp ${reqVal})`}>
                                      <span className="min-w-0 truncate">
                                        <span className="text-amber-500 font-mono font-bold mr-1">Lv.{index + 1}:</span>
                                        <span>{eff}</span>
                                      </span>
                                      <span className="text-purple-400 font-mono text-[9px] shrink-0">Yc.{reqVal}</span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </details>
                          </div>
                        )}

                        {/* Prerequisite requirements badge at bottom of card */}
                        {prerequisiteSkill && (
                          <div className="mt-3 pt-2 border-t border-purple-900/30 flex items-center justify-between">
                            <span className="text-[9px] text-purple-400 uppercase tracking-widest font-sans">Yêu cầu tiền đề:</span>
                            <span className="text-[9px] text-[#ffd700] bg-purple-950/80 px-2 py-0.5 rounded border border-purple-500/30 font-medium flex items-center gap-1.5">
                              <span>{prerequisiteSkill.icon}</span>
                              <span className="truncate max-w-[90px]">{prerequisiteSkill.title}</span>
                              <span className="text-purple-300 font-mono text-[8px]">(Cấp {skill.prerequisiteLevel || 1})</span>
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="text-purple-500/50 text-xs italic py-4 border border-dashed border-purple-950/40 rounded-xl px-6 w-full text-center max-w-sm">
                    Không có linh kỹ nào ở Tầng này
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
