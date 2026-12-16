import React, { useState, useEffect, useRef } from 'react';
import { X, Target, RotateCcw, Save, Download, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { DEFAULT_TARGETS } from '../../data/defaultMealPlan';
import { importAllData } from '../../utils/storage';

export default function SettingsModal({
  isOpen,
  onClose,
  targets,
  onSaveTargets,
  onDataImported
}) {
  const [calories, setCalories] = useState(targets.calories);
  const [protein, setProtein] = useState(targets.protein);
  const [carbs, setCarbs] = useState(targets.carbs);
  const [fat, setFat] = useState(targets.fat);
  const [fiber, setFiber] = useState(targets.fiber || 30);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [importStatus, setImportStatus] = useState(null); // { type: 'success' | 'error', message: string }
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (targets) {
      setCalories(targets.calories);
      setProtein(targets.protein);
      setCarbs(targets.carbs);
      setFat(targets.fat);
      setFiber(targets.fiber || 30);
    }
  }, [targets]);

  if (!isOpen) return null;

  // Caloric distribution from macros
  const calculatedCalFromMacros = (Number(protein) * 4) + (Number(carbs) * 4) + (Number(fat) * 9);
  const proteinPct = calculatedCalFromMacros > 0 ? Math.round(((Number(protein) * 4) / calculatedCalFromMacros) * 100) : 0;
  const carbsPct = calculatedCalFromMacros > 0 ? Math.round(((Number(carbs) * 4) / calculatedCalFromMacros) * 100) : 0;
  const fatPct = calculatedCalFromMacros > 0 ? Math.round(((Number(fat) * 9) / calculatedCalFromMacros) * 100) : 0;

  const handleResetToDefault = () => {
    setCalories(DEFAULT_TARGETS.calories);
    setProtein(DEFAULT_TARGETS.protein);
    setCarbs(DEFAULT_TARGETS.carbs);
    setFat(DEFAULT_TARGETS.fat);
    setFiber(DEFAULT_TARGETS.fiber);
  };

  const handlePresetSelect = (preset) => {
    setCalories(preset.calories);
    setProtein(preset.protein);
    setCarbs(preset.carbs);
    setFat(preset.fat);
    setFiber(preset.fiber);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const updated = {
      calories: Number(calories) || DEFAULT_TARGETS.calories,
      protein: Number(protein) || DEFAULT_TARGETS.protein,
      carbs: Number(carbs) || DEFAULT_TARGETS.carbs,
      fat: Number(fat) || DEFAULT_TARGETS.fat,
      fiber: Number(fiber) !== undefined && !isNaN(Number(fiber)) ? Number(fiber) : DEFAULT_TARGETS.fiber,
    };
    onSaveTargets(updated);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 700);
  };

  // Export JSON backup
  const handleExportData = () => {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('macro_tracker_')) {
        try {
          data[key] = JSON.parse(localStorage.getItem(key));
        } catch {
          data[key] = localStorage.getItem(key);
        }
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `macro_tracker_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON backup (Requirement 4)
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result);
        const count = importAllData(parsed);
        setImportStatus({
          type: 'success',
          message: `Successfully restored ${count} data records!`
        });
        if (onDataImported) onDataImported();
        setTimeout(() => {
          setImportStatus(null);
          onClose();
        }, 1200);
      } catch (err) {
        setImportStatus({
          type: 'error',
          message: 'Invalid JSON backup file. Please select a valid backup.'
        });
      }
    };
    reader.readAsText(file);
    // Reset file input value
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123C32]/65 dark:bg-[#123C32]/85 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#F5F7F2] text-[#123C32] dark:bg-[#123C32] dark:text-[#F5F7F2] border border-[#123C32]/25 dark:border-[#F5F7F2]/25 rounded-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="p-5 border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15 flex items-center justify-between bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.05]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#C6FF4D] text-[#123C32] border border-[#123C32]/20 dark:border-transparent">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg">Daily Nutrition Goals</h3>
              <p className="text-xs text-[#123C32]/70 dark:text-[#F5F7F2]/70">Configure calories, protein, carbs, fat, and fiber targets</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#123C32]/75 dark:text-[#F5F7F2]/75 hover:text-[#123C32] hover:bg-[#C6FF4D] rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="p-5 space-y-5">
          
          {/* Quick Presets */}
          <div>
            <label className="block text-xs font-semibold text-[#123C32]/80 dark:text-[#F5F7F2]/80 uppercase tracking-wider mb-2">
              Goal Presets
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handlePresetSelect({ calories: 2550, protein: 125, carbs: 355, fat: 70, fiber: 30 })}
                className="p-2.5 rounded-xl text-left bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32]/15 hover:border-[#C6FF4D] transition"
              >
                <div className="text-xs font-bold">Lean Muscle</div>
                <div className="text-[10px] text-[#C6FF4D] dark:text-[#123C32]/75 font-mono font-semibold">2,550 kcal • 125g P</div>
              </button>

              <button
                type="button"
                onClick={() => handlePresetSelect({ calories: 2400, protein: 140, carbs: 290, fat: 65, fiber: 35 })}
                className="p-2.5 rounded-xl text-left bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32]/15 hover:border-[#C6FF4D] transition"
              >
                <div className="text-xs font-bold">High Protein</div>
                <div className="text-[10px] text-[#C6FF4D] dark:text-[#123C32]/75 font-mono font-semibold">2,400 kcal • 140g P</div>
              </button>

              <button
                type="button"
                onClick={() => handlePresetSelect({ calories: 2800, protein: 135, carbs: 400, fat: 75, fiber: 32 })}
                className="p-2.5 rounded-xl text-left bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32]/15 hover:border-[#C6FF4D] transition"
              >
                <div className="text-xs font-bold">Hypertrophy Bulk</div>
                <div className="text-[10px] text-[#C6FF4D] dark:text-[#123C32]/75 font-mono font-semibold">2,800 kcal • 135g P</div>
              </button>
            </div>
          </div>

          {/* Calorie target input */}
          <div>
            <label className="block text-xs font-semibold text-[#123C32] dark:text-[#C6FF4D] uppercase tracking-wider mb-1.5">
              Daily Calorie Target (kcal) *
            </label>
            <input
              type="number"
              min="500"
              max="10000"
              required
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-4 py-3 text-lg font-black text-[#123C32] focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D] font-mono"
            />
            <span className="text-[11px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-1 block">Default: 2,550 kcal (Lean muscle hypertrophy plan)</span>
          </div>

          {/* 4 Macro Target Inputs: Protein, Carbs, Fat, Fiber */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
            <div>
              <label className="block text-xs font-semibold text-[#123C32] dark:text-[#F5F7F2] uppercase tracking-wider mb-1.5 font-sans">
                Protein (g) *
              </label>
              <input
                type="number"
                min="10"
                max="500"
                required
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2.5 text-base font-bold text-[#123C32] focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D] font-mono"
              />
              <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block font-sans">Def: 125g</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#123C32] dark:text-[#F5F7F2] uppercase tracking-wider mb-1.5 font-sans">
                Carbs (g) *
              </label>
              <input
                type="number"
                min="10"
                max="1000"
                required
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2.5 text-base font-bold text-[#123C32] focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D] font-mono"
              />
              <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block font-sans">Def: 355g</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#123C32] dark:text-[#F5F7F2] uppercase tracking-wider mb-1.5 font-sans">
                Fat (g) *
              </label>
              <input
                type="number"
                min="5"
                max="300"
                required
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2.5 text-base font-bold text-[#123C32] focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D] font-mono"
              />
              <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block font-sans">Def: 70g</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#123C32] dark:text-[#C6FF4D] uppercase tracking-wider mb-1.5 font-sans">
                Fiber (g) *
              </label>
              <input
                type="number"
                min="5"
                max="100"
                required
                value={fiber}
                onChange={(e) => setFiber(e.target.value)}
                className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2.5 text-base font-bold text-[#123C32] focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D] font-mono"
              />
              <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block font-sans">Def: 30g</span>
            </div>
          </div>

          {/* Macro Split Distribution Preview */}
          <div className="p-3.5 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2]/[0.07] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span>Energy Distribution:</span>
              <span className="font-mono text-[#C6FF4D] font-semibold">{calculatedCalFromMacros} kcal calculated</span>
            </div>
            
            <div className="h-2.5 w-full bg-[#123C32] border border-[#F5F7F2]/25 rounded-full overflow-hidden flex">
              <div style={{ width: `${proteinPct}%` }} className="h-full bg-[#C6FF4D]" title={`Protein: ${proteinPct}%`} />
              <div style={{ width: `${carbsPct}%` }} className="h-full bg-[#F5F7F2]" title={`Carbs: ${carbsPct}%`} />
              <div style={{ width: `${fatPct}%` }} className="h-full bg-[#F5F7F2]/40" title={`Fat: ${fatPct}%`} />
            </div>

            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#C6FF4D] font-semibold">{proteinPct}% Protein</span>
              <span className="text-[#F5F7F2] font-semibold">{carbsPct}% Carbs</span>
              <span className="text-[#F5F7F2]/75 font-semibold">{fatPct}% Fat</span>
            </div>
          </div>

          {/* Import / Export Notification Feedback */}
          {importStatus && (
            <div className={`p-3 rounded-xl border flex items-center gap-2 text-xs font-bold ${
              importStatus.type === 'success'
                ? 'bg-[#C6FF4D] border-[#123C32]/25 dark:border-[#C6FF4D] text-[#123C32]'
                : 'bg-[#F5F7F2] border-[#123C32] text-[#123C32]'
            }`}>
              {importStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#123C32] shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-[#123C32] shrink-0" />
              )}
              <span>{importStatus.message}</span>
            </div>
          )}

          {/* Backup Management (Requirement 4: Export and Import Backup JSON) */}
          <div className="pt-2 border-t border-[#123C32]/15 dark:border-[#F5F7F2]/15">
            <span className="text-[11px] font-bold text-[#123C32]/75 dark:text-[#F5F7F2]/75 uppercase tracking-wider block mb-2">
              Data Backup & Transfer
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleExportData}
                className="flex-1 py-2 px-3 rounded-xl bg-[#123C32] hover:bg-[#C6FF4D] text-[#F5F7F2] hover:text-[#123C32] border border-[#123C32] dark:bg-[#F5F7F2] dark:hover:bg-[#C6FF4D] dark:text-[#123C32] dark:border-[#F5F7F2] text-xs font-bold transition flex items-center justify-center gap-1.5"
                title="Export all data and history as a JSON file"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Backup (JSON)</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 py-2 px-3 rounded-xl bg-[#123C32]/10 hover:bg-[#123C32]/20 text-[#123C32] border border-[#123C32]/20 dark:bg-[#F5F7F2]/10 dark:hover:bg-[#F5F7F2]/20 dark:text-[#F5F7F2] dark:border-[#F5F7F2]/20 text-xs font-semibold transition flex items-center justify-center gap-1.5"
                title="Restore from JSON backup file"
              >
                <Upload className="w-3.5 h-3.5 text-[#123C32] dark:text-[#C6FF4D]" />
                <span>Import Backup</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleResetToDefault}
              className="px-3 py-2.5 rounded-xl bg-[#123C32]/10 hover:bg-[#123C32]/20 text-[#123C32] dark:bg-[#F5F7F2]/15 dark:hover:bg-[#F5F7F2]/25 dark:text-[#F5F7F2] text-xs font-semibold transition flex items-center gap-1.5"
              title="Reset values to 2,550 kcal / 125g P / 355g C / 70g F / 30g Fiber"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Defaults
            </button>

            <button
              type="submit"
              className="flex-1 py-2.5 bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] border border-[#123C32]/25 dark:border-transparent font-extrabold text-sm rounded-xl transition shadow-glow-lime flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4 stroke-[2.5]" />
              {savedSuccess ? 'Saved Goals!' : 'Save Goals'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
