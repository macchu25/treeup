import React, { useState } from 'react';

function TreeNode({ skill, allSkills, selectedSkillId, onSelect, level = 0 }) {
  const children = allSkills.filter(s => s.prerequisiteId === skill.id);
  const isSelected = selectedSkillId === skill.id;

  return (
    <div className="flex flex-col select-none" style={{ marginLeft: level > 0 ? '8px' : '0' }}>
      <div
        id={`skill-tree-node-${skill.id}`}
        onClick={() => onSelect(skill.id)}
        className={`flex items-center gap-2 px-3 py-2.5 my-1 rounded border border-purple-950/40 cursor-pointer transition-all duration-200 ${
          isSelected 
            ? 'bg-purple-950/60 border-[#ffd700]/70 text-[#ffd700] font-semibold shadow-md active-glow shadow-purple-900/40' 
            : 'bg-purple-950/20 hover:bg-purple-900/35 text-purple-200 border-transparent'
        }`}
      >
        {level > 0 && (
          <span className="text-purple-400/60 font-mono text-xs select-none">├─</span>
        )}
        <span className="text-xl flex-shrink-0">{skill.icon || '✨'}</span>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="truncate text-xs font-semibold tracking-wide font-sans">{skill.title}</span>
          <span className="text-[10px] text-purple-400 font-mono flex items-center gap-2">
            <span>Tầng {skill.tier || 1}</span>
            <span>•</span>
            <span className="text-amber-400">{skill.spiritCost || 0} 🔮</span>
            <span>•</span>
            <span>Cấp {skill.maxLevel || 1}</span>
          </span>
        </div>
      </div>
      
      {children.length > 0 && (
        <div className="pl-2 border-l border-purple-500/20 ml-2">
          {children.map(child => (
            <TreeNode
              key={child.id}
              skill={child}
              allSkills={allSkills}
              selectedSkillId={selectedSkillId}
              onSelect={onSelect}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function LeftPanel({
  skills,
  selectedSkillId,
  onSelectSkill,
  onAddSkill,
  onCloneSkill,
  onDeleteSkill
}) {
  const [searchQuery, setSearchQuery] = useState('');

  // Determine root nodes: nodes that have no prerequisite, or whose prerequisite does not exist in our skills array
  const rootSkills = skills.filter(
    s => !s.prerequisiteId || !skills.some(parent => parent.id === s.prerequisiteId)
  );

  // Filter skills if there is a search query
  const filteredSkills = skills.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedSkill = skills.find(s => s.id === selectedSkillId);

  return (
    <aside className="w-full lg:w-80 flex flex-col h-full glass-panel border-purple-900/60 rounded-xl overflow-hidden">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-purple-900/60 bg-purple-950/30 flex items-center justify-between">
        <h2 className="text-[#ffd700] font-cinzel font-bold text-lg tracking-wider flex items-center gap-2">
          <span>📜</span> CÁT TIÊN DANH SÁCH
        </h2>
        <span className="text-[11px] bg-purple-900/50 px-2 py-0.5 rounded-full text-purple-300 font-mono">
          {skills.length} Linh Kỹ
        </span>
      </div>

      {/* Search Field */}
      <div className="p-3 border-b border-purple-900/40 bg-purple-950/10">
        <div className="relative">
          <input
            id="sidebar-search-input"
            type="text"
            placeholder="Tìm kiếm linh kỹ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full form-input text-sm pl-8 pr-3 py-1.5 focus:border-[#ffd700]"
          />
          <span className="absolute left-2.5 top-1.5 text-purple-400 select-none pointer-events-none">🔍</span>
          {searchQuery && (
            <button
              id="clear-search-btn"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1.5 text-purple-400 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Tree Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        {searchQuery ? (
          // Flattened list view for search results
          filteredSkills.length > 0 ? (
            filteredSkills.map(skill => (
              <div
                key={skill.id}
                id={`search-item-${skill.id}`}
                onClick={() => onSelectSkill(skill.id)}
                className={`flex items-center gap-2 px-3 py-2.5 my-1 rounded border border-purple-950/40 cursor-pointer transition-all duration-200 ${
                  selectedSkillId === skill.id
                    ? 'bg-purple-950/60 border-[#ffd700] text-[#ffd700] active-glow font-semibold'
                    : 'bg-purple-950/10 hover:bg-purple-900/30 text-purple-200'
                }`}
              >
                <span className="text-xl">{skill.icon || '✨'}</span>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="truncate text-xs font-semibold font-sans">{skill.title}</span>
                  <span className="text-[10px] text-purple-400 font-mono">
                    Tầng {skill.tier} • {skill.spiritCost}🔮
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-purple-400 text-xs italic font-sans">
              Không tìm thấy linh kỹ nào...
            </div>
          )
        ) : (
          // Tree structure view
          rootSkills.length > 0 ? (
            rootSkills.map(skill => (
              <TreeNode
                key={skill.id}
                skill={skill}
                allSkills={skills}
                selectedSkillId={selectedSkillId}
                onSelect={onSelectSkill}
              />
            ))
          ) : (
            <div className="text-center py-8 text-purple-400 text-xs italic font-sans">
              Chưa có linh kỹ nào. Nhấp Thêm mới bên dưới!
            </div>
          )
        )}
      </div>

      {/* Action Buttons */}
      <div className="p-3 bg-purple-950/40 border-t border-purple-900/60 space-y-2">
        <button
          id="btn-add-skill"
          onClick={() => onAddSkill(selectedSkillId)}
          className="w-full bg-gradient-to-r from-purple-800 to-indigo-900 hover:from-purple-700 hover:to-indigo-850 border border-purple-500/30 hover:border-purple-400 text-white font-semibold py-2 px-4 rounded-md text-xs transition duration-250 flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-purple-950/50"
        >
          <span>➕</span> Thêm Linh Kỹ Mới
          {selectedSkill && (
            <span className="text-[10px] bg-purple-950/60 px-1.5 py-0.5 rounded text-purple-200 border border-purple-500/20 font-normal">
              phụ thuộc: {selectedSkill.icon}
            </span>
          )}
        </button>

        <div className="flex gap-2">
          <button
            id="btn-clone-skill"
            onClick={() => selectedSkillId && onCloneSkill(selectedSkillId)}
            disabled={!selectedSkillId}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-medium border transition duration-200 cursor-pointer ${
              selectedSkillId
                ? 'bg-purple-900/40 hover:bg-purple-800/60 border-purple-500/30 text-purple-250 hover:text-white'
                : 'bg-purple-950/10 border-purple-950 text-purple-600 cursor-not-allowed'
            }`}
          >
            <span>📋</span> Nhân Bản
          </button>
          
          <button
            id="btn-delete-skill"
            onClick={() => selectedSkillId && onDeleteSkill(selectedSkillId)}
            disabled={!selectedSkillId}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-medium border transition duration-200 cursor-pointer ${
              selectedSkillId
                ? 'bg-red-950/40 hover:bg-red-900/50 border-red-500/30 text-red-300 hover:text-red-200'
                : 'bg-purple-950/10 border-purple-950 text-purple-600 cursor-not-allowed'
            }`}
          >
            <span>🗑️</span> Xóa
          </button>
        </div>
      </div>
    </aside>
  );
}
