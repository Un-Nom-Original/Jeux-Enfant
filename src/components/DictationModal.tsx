import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Check, Plus, Trash2, X } from 'lucide-react';
import { useSound } from '../context/SoundContext';
import {
  loadDictationConfig,
  parseDictationInput,
  saveDictationConfig,
} from '../utils/customWords';

interface DictationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onChanged?: () => void;
}

export function DictationModal({ isOpen, onClose, onChanged }: DictationModalProps) {
  const { playClick, playWin } = useSound();
  const [words, setWords] = useState<string[]>([]);
  const [enabled, setEnabled] = useState(false);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    if (isOpen) {
      const cfg = loadDictationConfig();
      setWords(cfg.words);
      setEnabled(cfg.enabled);
      setInputText('');
    }
  }, [isOpen]);

  const commitChanges = (nextWords: string[], nextEnabled: boolean) => {
    const saved = saveDictationConfig(nextWords, nextEnabled);
    setWords(saved.words);
    setEnabled(saved.enabled);
    onChanged?.();
  };

  const handleAddWords = () => {
    const parsed = parseDictationInput(inputText);
    if (parsed.length === 0) return;
    playClick();
    commitChanges([...words, ...parsed], true);
    setInputText('');
  };

  const handleRemoveWord = (word: string) => {
    playClick();
    const next = words.filter((w) => w !== word);
    commitChanges(next, enabled && next.length > 0);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-amber-950/45 backdrop-blur-xs"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dictation-title"
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            className="relative z-10 flex w-full max-w-lg max-h-[90dvh] flex-col rounded-3xl bg-[#FFFDF9] p-5 sm:p-6 shadow-2xl border-4 border-purple-200 overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-purple-100">
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-7 w-7 text-purple-600" />
                <div>
                  <h2 id="dictation-title" className="font-display text-2xl font-bold text-amber-950">
                    Mots de dictée
                  </h2>
                  <p className="text-xs font-bold text-amber-900/70">
                    Utilisés dans Écoute & Trouve, Pendu, Mots Mélangés et Mots Mêlés !
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onClose();
                }}
                aria-label="Fermer"
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-50 text-purple-900 hover:bg-purple-100 active:scale-95 transition"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Activation */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-purple-50 p-3.5 border border-purple-200">
              <div>
                <p className="font-display text-base font-bold text-purple-950">
                  Mode Dictée de la semaine
                </p>
                <p className="text-xs font-semibold text-purple-800/75">
                  {enabled
                    ? 'Activé : les jeux de français utilisent ta liste !'
                    : 'Désactivé : les jeux utilisent les mots standards.'}
                </p>
              </div>
              <button
                type="button"
                disabled={words.length === 0}
                onClick={() => {
                  playClick();
                  commitChanges(words, !enabled);
                }}
                className={`h-11 shrink-0 rounded-2xl px-4 font-display text-sm font-bold transition active:scale-95 disabled:opacity-40 ${
                  enabled
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'bg-white text-purple-900 border-2 border-purple-200'
                }`}
              >
                {enabled ? 'Activé ✓' : 'Activer'}
              </button>
            </div>

            {/* Saisie de nouveaux mots */}
            <div className="mt-4 space-y-2">
              <label htmlFor="dictation-input" className="text-xs font-extrabold text-amber-900/80">
                Ajoute les mots de la semaine (séparés par une virgule ou un retour à la ligne) :
              </label>
              <div className="flex gap-2">
                <input
                  id="dictation-input"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddWords();
                    }
                  }}
                  placeholder="ex: château, papillon, école, maison"
                  className="h-12 flex-1 rounded-2xl border-2 border-amber-200 bg-white px-3.5 text-sm font-bold text-amber-950 focus:border-purple-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddWords}
                  className="flex h-12 items-center gap-1 rounded-2xl bg-purple-600 px-4 font-display text-sm font-bold text-white shadow-sm hover:bg-purple-700 active:scale-95 transition"
                >
                  <Plus className="h-4 w-4" />
                  Ajouter
                </button>
              </div>
            </div>

            {/* Liste des mots */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-900/60">
                  Liste actuelle ({words.length} mot{words.length > 1 ? 's' : ''})
                </span>
                {words.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      commitChanges([], false);
                    }}
                    className="flex items-center gap-1 text-xs font-extrabold text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Tout effacer
                  </button>
                )}
              </div>

              {words.length === 0 ? (
                <p className="rounded-2xl bg-amber-50/70 p-4 text-center text-xs font-bold text-amber-800/70">
                  Aucun mot ajouté pour le moment. Entre tes premiers mots ci-dessus !
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {words.map((word) => (
                    <span
                      key={word}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-purple-100 px-3 py-1.5 font-display text-sm font-bold text-purple-950"
                    >
                      {word}
                      <button
                        type="button"
                        onClick={() => handleRemoveWord(word)}
                        aria-label={`Retirer ${word}`}
                        className="rounded-full p-0.5 text-purple-600 hover:bg-purple-200"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  playWin();
                  onClose();
                }}
                className="flex h-12 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-500 px-6 font-display text-base font-bold text-white shadow-md active:scale-95 transition"
              >
                <Check className="h-5 w-5" />
                Terminer
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
