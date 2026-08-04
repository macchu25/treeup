import React, { useState, useEffect } from 'react';

export default function JsonModal({ isOpen, mode, onClose, skills, onImport }) {
  const [jsonText, setJsonText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Set initial text for export mode when open
  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setSuccessMsg('');
      if (mode === 'export') {
        setJsonText(JSON.stringify(skills, null, 2));
      } else {
        setJsonText('');
      }
    }
  }, [isOpen, mode, skills]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      setSuccessMsg('Đã sao chép vào bộ nhớ tạm!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg('Không thể sao chép tự động. Hãy bôi đen và sao chép thủ công.');
    }
  };

  const handleDownload = () => {
    try {
      const blob = new Blob([jsonText], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `upgrade_tree_${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setSuccessMsg('Đã tải xuống tệp JSON!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg('Không thể tải xuống tệp.');
    }
  };

  const handleSubmitImport = () => {
    setErrorMsg('');
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed)) {
        throw new Error('Dữ liệu JSON phải là một Mảng (Array) các Linh Kỹ.');
      }

      // Check fields for each skill
      parsed.forEach((item, index) => {
        if (!item.id) {
          throw new Error(`Linh kỹ ở vị trí số ${index + 1} thiếu trường 'id' bắt buộc.`);
        }
        if (!item.title) {
          throw new Error(`Linh kỹ ở vị trí số ${index + 1} thiếu trường 'title' (Tên nâng cấp).`);
        }
        if (!item.tier) {
          throw new Error(`Linh kỹ ở vị trí số ${index + 1} thiếu trường 'tier' (Tầng hàng).`);
        }
      });

      onImport(parsed);
      onClose();
    } catch (err) {
      setErrorMsg(`Lỗi nhập liệu: ${err.message}`);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0d041c]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      {/* Modal Card */}
      <div 
        id="json-modal-container"
        className="w-full max-w-lg glass-panel border-[#ffd700]/30 rounded-2xl overflow-hidden shadow-2xl relative"
      >
        {/* Close Button */}
        <button
          id="btn-close-modal"
          onClick={onClose}
          className="absolute top-4 right-4 text-purple-400 hover:text-white transition-colors duration-150 text-xl font-bold cursor-pointer"
        >
          ✕
        </button>

        {/* Modal Header */}
        <div className="p-5 border-b border-purple-900/60 bg-purple-950/40">
          <h2 className="text-[#ffd700] font-cinzel font-bold text-lg tracking-wider text-gold-glow flex items-center gap-2">
            {mode === 'export' ? (
              <><span>📜</span> XUẤT BẢN THIÊN THƯ</>
            ) : (
              <><span>📥</span> PHỤC HỒI THIÊN THƯ</>
            )}
          </h2>
          <p className="text-[11px] text-purple-300 font-sans mt-0.5">
            {mode === 'export' 
              ? 'Lưu trữ cấu trúc Cây Nâng Cấp dưới định dạng văn bản JSON' 
              : 'Dán đoạn dữ liệu JSON để tái dựng sơ đồ Cây Nâng Cấp'}
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="modal-json-textarea" className="text-xs font-semibold text-purple-300">
              Dữ liệu cấu trúc JSON
            </label>
            <textarea
              id="modal-json-textarea"
              rows="10"
              value={jsonText}
              onChange={(e) => mode === 'import' && setJsonText(e.target.value)}
              readOnly={mode === 'export'}
              placeholder='[{"id":"1","title":"Linh Kỹ Mới","tier":1,"spiritCost":10,"maxLevel":5,"prerequisiteId":null,"icon":"✨","description":""}]'
              className="form-input text-xs font-mono w-full bg-black/50 border-purple-900/60 text-[#a855f7] focus:text-purple-100 placeholder-purple-800 focus:border-[#ffd700] leading-relaxed resize-none"
            />
          </div>

          {/* Feedback messages */}
          {errorMsg && (
            <div className="p-2.5 bg-red-950/40 border border-red-500/30 rounded text-red-300 text-xs font-sans">
              ⚠️ {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-2.5 bg-green-950/40 border border-green-500/30 rounded text-green-300 text-xs font-sans">
              ✅ {successMsg}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-purple-950/40 border-t border-purple-900/60 flex justify-end gap-2.5">
          <button
            id="btn-modal-cancel"
            onClick={onClose}
            className="px-4 py-2 bg-purple-950/30 hover:bg-purple-900/40 border border-purple-800/40 hover:border-purple-600 rounded-lg text-xs text-purple-200 transition-colors duration-150 cursor-pointer"
          >
            Đóng
          </button>

          {mode === 'export' ? (
            <>
              <button
                id="btn-modal-copy"
                onClick={handleCopy}
                className="px-4 py-2 bg-purple-900/50 hover:bg-purple-800/70 border border-purple-500/30 rounded-lg text-xs text-white transition-colors duration-150 flex items-center gap-1.5 cursor-pointer"
              >
                <span>📋</span> Sao Chép
              </button>
              <button
                id="btn-modal-download"
                onClick={handleDownload}
                className="px-4 py-2 bg-gradient-to-r from-yellow-600 to-amber-700 hover:from-yellow-500 hover:to-amber-600 border border-[#ffd700]/30 rounded-lg text-xs text-black font-semibold transition-colors duration-150 flex items-center gap-1.5 cursor-pointer"
              >
                <span>💾</span> Tải Tệp JSON
              </button>
            </>
          ) : (
            <button
              id="btn-modal-import-submit"
              onClick={handleSubmitImport}
              disabled={!jsonText.trim()}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                jsonText.trim()
                  ? 'bg-gradient-to-r from-purple-800 to-indigo-900 hover:from-purple-700 hover:to-indigo-800 border border-purple-500/30 text-white'
                  : 'bg-purple-950/40 border-purple-950 text-purple-600 cursor-not-allowed'
              }`}
            >
              <span>📥</span> Nhập Linh Kỹ
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
