import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Download,
  Heart,
  MessageSquareHeart,
  Send,
  Star,
  Sticker,
  Trash2,
} from 'lucide-react';
import { useSound } from '../../../context/SoundContext';
import { JOURNAL_STICKERS, QUICK_FAMILY_COMPLIMENTS } from '../lessons';
import { compressImageDataUrl } from '../storage';
import type { FamilyCompliment, JournalEntry, PlacedSticker } from '../types';

interface ArtJournalProps {
  entries: JournalEntry[];
  onAddEntry: (entry: JournalEntry) => void;
  onUpdateEntry: (id: string, updater: (entry: JournalEntry) => JournalEntry) => void;
  onDeleteEntry: (id: string) => void;
}

const SOURCE_BADGES: Record<JournalEntry['source'], { label: string; cls: string }> = {
  lesson: { label: 'Leçon', cls: 'bg-orange-100 text-orange-800' },
  playground: { label: 'Atelier libre', cls: 'bg-fuchsia-100 text-fuchsia-800' },
  paper: { label: 'Papier', cls: 'bg-sky-100 text-sky-800' },
};

export function ArtJournal({
  entries,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}: ArtJournalProps) {
  const { playClick, playWin } = useSound();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [filter, setFilter] = useState<'all' | JournalEntry['source']>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggingStickerId, setDraggingStickerId] = useState<string | null>(null);

  const [author, setAuthor] = useState('Maman / Papa');
  const [complimentText, setComplimentText] = useState('');

  const selectedEntry = entries.find((e) => e.id === selectedId) ?? null;

  const filteredEntries = entries.filter((e) => (filter === 'all' ? true : e.source === filter));

  const handleImportPaperPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      if (!raw) return;
      const compressed = await compressImageDataUrl(raw, 600, 460, 0.8);
      playWin();
      const entry: JournalEntry = {
        id: `paper-${Date.now()}`,
        title: 'Mon dessin sur papier',
        createdAt: Date.now(),
        source: 'paper',
        imageDataUrl: compressed,
        stickers: [],
        note: '',
        familyCompliments: [],
      };
      onAddEntry(entry);
      setSelectedId(entry.id);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddSticker = (emoji: string) => {
    if (!selectedEntry) return;
    playClick();
    const sticker: PlacedSticker = {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      emoji,
      x: 18 + Math.round(Math.random() * 64),
      y: 18 + Math.round(Math.random() * 64),
      scale: 1,
    };
    onUpdateEntry(selectedEntry.id, (e) => ({
      ...e,
      stickers: [...e.stickers, sticker],
    }));
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingStickerId || !selectedEntry || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
    onUpdateEntry(selectedEntry.id, (entry) => ({
      ...entry,
      stickers: entry.stickers.map((st) =>
        st.id === draggingStickerId ? { ...st, x, y } : st,
      ),
    }));
  };

  const handleRemoveSticker = (stickerId: string) => {
    if (!selectedEntry) return;
    playClick();
    onUpdateEntry(selectedEntry.id, (entry) => ({
      ...entry,
      stickers: entry.stickers.filter((st) => st.id !== stickerId),
    }));
  };

  const handleAddCompliment = (message: string, emoji = '❤️') => {
    if (!selectedEntry || !message.trim()) return;
    playWin();
    const comp: FamilyCompliment = {
      id: `comp-${Date.now()}`,
      author: author.trim() || 'Famille',
      message: message.trim(),
      emoji,
      createdAt: Date.now(),
    };
    onUpdateEntry(selectedEntry.id, (entry) => ({
      ...entry,
      familyCompliments: [comp, ...entry.familyCompliments],
    }));
    setComplimentText('');
  };

  const handleDownloadDecoratedPng = (entry: JournalEntry) => {
    playClick();
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width || 600;
      canvas.height = img.height || 450;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const st of entry.stickers) {
        const fontSize = Math.round(Math.min(canvas.width, canvas.height) * 0.1 * st.scale);
        ctx.font = `${fontSize}px sans-serif`;
        ctx.fillText(st.emoji, (st.x / 100) * canvas.width, (st.y / 100) * canvas.height);
      }
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `${entry.title.replace(/\s+/g, '-').toLowerCase()}.png`;
      a.click();
    };
    img.src = entry.imageDataUrl;
  };

  // Vue détaillée d'une page du Carnet
  if (selectedEntry) {
    const dateStr = new Date(selectedEntry.createdAt).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    return (
      <div className="flex w-full flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              setSelectedId(null);
            }}
            className="flex items-center gap-1.5 rounded-xl bg-amber-100 px-3.5 py-2 text-xs font-extrabold text-amber-950 hover:bg-amber-200 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour au Carnet
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleDownloadDecoratedPng(selectedEntry)}
              className="flex items-center gap-1.5 rounded-xl bg-sky-100 px-3.5 py-2 text-xs font-extrabold text-sky-900 hover:bg-sky-200 transition"
            >
              <Download className="h-4 w-4" />
              Télécharger PNG
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                onDeleteEntry(selectedEntry.id);
                setSelectedId(null);
              }}
              className="flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-600 hover:bg-rose-100 transition"
            >
              <Trash2 className="h-4 w-4" />
              Supprimer
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]">
          {/* Page dessin + autocollants déplaçables */}
          <div className="flex flex-col gap-3 rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                value={selectedEntry.title}
                onChange={(e) =>
                  onUpdateEntry(selectedEntry.id, (prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                className="font-display text-xl font-bold text-amber-950 bg-transparent border-b border-transparent focus:border-orange-300 outline-none flex-1"
              />
              <span className="text-xs font-bold text-amber-800/70">{dateStr}</span>
            </div>

            <div
              ref={stageRef}
              onPointerMove={handleStagePointerMove}
              onPointerUp={() => setDraggingStickerId(null)}
              onPointerLeave={() => setDraggingStickerId(null)}
              className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 border-amber-100 bg-[#FFFDF8] select-none touch-none"
            >
              <img
                src={selectedEntry.imageDataUrl}
                alt={selectedEntry.title}
                className="h-full w-full object-contain pointer-events-none"
              />

              {selectedEntry.stickers.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  title="Glisse pour déplacer · Double-clic pour retirer"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingStickerId(st.id);
                  }}
                  onDoubleClick={() => handleRemoveSticker(st.id)}
                  style={{
                    left: `${st.x}%`,
                    top: `${st.y}%`,
                    transform: `translate(-50%, -50%) scale(${st.scale})`,
                  }}
                  className="absolute cursor-grab active:cursor-grabbing text-3xl sm:text-4xl drop-shadow-sm hover:scale-110 transition-transform"
                >
                  {st.emoji}
                </button>
              ))}
            </div>

            {/* Barre d'autocollants */}
            <div className="rounded-2xl bg-amber-50/80 p-3 border border-amber-100">
              <p className="flex items-center gap-1.5 text-xs font-black text-amber-900 mb-2">
                <Sticker className="h-4 w-4 text-orange-500" />
                Décore avec des autocollants (glisse-les, double-clic pour retirer)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {JOURNAL_STICKERS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => handleAddSticker(emoji)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-xl shadow-2xs border border-amber-200/70 hover:scale-110 active:scale-95 transition"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Colonne Notes & Compliments de la famille */}
          <div className="flex flex-col gap-3">
            {/* Note personnelle de l'enfant */}
            <div className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-xs space-y-2">
              <p className="font-display text-base font-bold text-amber-950">
                📝 Ma petite note d’artiste
              </p>
              <textarea
                rows={3}
                value={selectedEntry.note}
                onChange={(e) =>
                  onUpdateEntry(selectedEntry.id, (prev) => ({
                    ...prev,
                    note: e.target.value,
                  }))
                }
                placeholder="Raconte ton dessin, comment tu l'as fait ou ce que tu aimes le plus..."
                className="w-full rounded-2xl border border-amber-200 bg-amber-50/40 p-2.5 text-xs font-bold text-amber-950 outline-none focus:ring-2 focus:ring-orange-300"
              />
            </div>

            {/* Compliments de la famille (fonctionnalité phare de Simply Draw) */}
            <div className="flex-1 rounded-3xl border-2 border-pink-200 bg-gradient-to-b from-pink-50/80 to-white p-4 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <MessageSquareHeart className="h-5 w-5 text-pink-500" />
                <h4 className="font-display text-base font-bold text-amber-950">
                  Compliments de la famille
                </h4>
              </div>

              {/* Boutons rapides */}
              <div className="flex flex-wrap gap-1.5">
                {QUICK_FAMILY_COMPLIMENTS.map((q, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAddCompliment(q.message, q.emoji)}
                    className="rounded-xl bg-white px-2.5 py-1 text-[11px] font-extrabold text-pink-800 border border-pink-200 hover:bg-pink-50 transition"
                  >
                    {q.emoji} {q.message.slice(0, 28)}…
                  </button>
                ))}
              </div>

              {/* Formulaire personnalisé */}
              <div className="space-y-1.5">
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="De la part de (ex. Maman, Papa, Mamie...)"
                  className="w-full rounded-xl border border-pink-200 bg-white px-3 py-1.5 text-xs font-bold text-amber-950 outline-none"
                />
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={complimentText}
                    onChange={(e) => setComplimentText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddCompliment(complimentText, '❤️');
                    }}
                    placeholder="Écrire un mot d'encouragement..."
                    className="flex-1 rounded-xl border border-pink-200 bg-white px-3 py-1.5 text-xs font-bold text-amber-950 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddCompliment(complimentText, '❤️')}
                    className="flex items-center gap-1 rounded-xl bg-pink-500 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-pink-600 transition"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Liste des compliments */}
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {selectedEntry.familyCompliments.length === 0 ? (
                  <p className="text-xs font-bold text-amber-800/60 italic">
                    Montre ton dessin à ta famille pour recevoir un premier compliment !
                  </p>
                ) : (
                  selectedEntry.familyCompliments.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl bg-white p-2.5 border border-pink-100 shadow-2xs"
                    >
                      <p className="text-xs font-black text-pink-700">
                        {c.emoji} {c.author}
                      </p>
                      <p className="text-xs font-bold text-amber-950/90 mt-0.5">{c.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Vue Grille du Carnet d'Artiste
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-white/95 p-3.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all' as const, label: `Tout (${entries.length})` },
            { id: 'lesson' as const, label: 'Leçons' },
            { id: 'playground' as const, label: 'Atelier libre' },
            { id: 'paper' as const, label: 'Papier' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playClick();
                setFilter(tab.id);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                filter === tab.id
                  ? 'bg-fuchsia-500 text-white shadow-xs'
                  : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImportPaperPhoto}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 active:scale-95 transition"
          >
            <Camera className="h-4 w-4" />
            Ajouter un dessin papier (Photo)
          </button>
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-amber-200 bg-white/70 py-14 px-4 text-center">
          <span className="text-5xl">📔</span>
          <h3 className="font-display text-xl font-bold text-amber-950">
            Ton Carnet d’Artiste est prêt !
          </h3>
          <p className="max-w-md text-xs sm:text-sm font-bold text-amber-800/75">
            Termine une leçon guidée, crée un dessin dans l’Atelier Libre ou ajoute une photo de ton
            cahier papier pour commencer ta collection et la décorer d’autocollants.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEntries.map((entry) => {
            const badge = SOURCE_BADGES[entry.source];
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  playClick();
                  setSelectedId(entry.id);
                }}
                className="group flex flex-col overflow-hidden rounded-3xl border-2 border-amber-200 bg-white text-left shadow-xs hover:border-fuchsia-400 hover:shadow-md transition"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FFFDF8] border-b border-amber-100">
                  <img
                    src={entry.imageDataUrl}
                    alt={entry.title}
                    className="h-full w-full object-contain group-hover:scale-[1.02] transition-transform"
                  />
                  {entry.stickers.map((st) => (
                    <span
                      key={st.id}
                      style={{ left: `${st.x}%`, top: `${st.y}%` }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-2xl"
                    >
                      {st.emoji}
                    </span>
                  ))}
                  <span
                    className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-black ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                  {entry.stars && (
                    <span className="absolute right-2.5 top-2.5 flex items-center gap-0.5 rounded-full bg-white/90 px-2 py-0.5">
                      {Array.from({ length: entry.stars }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-500" />
                      ))}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <h4 className="font-display text-base font-bold text-amber-950 truncate">
                      {entry.title}
                    </h4>
                    <p className="text-[11px] font-bold text-amber-800/70">
                      {new Date(entry.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  {entry.familyCompliments.length > 0 && (
                    <span className="flex items-center gap-1 rounded-full bg-pink-100 px-2 py-0.5 text-[11px] font-black text-pink-700">
                      <Heart className="h-3 w-3 fill-pink-500 text-pink-500" />
                      {entry.familyCompliments.length}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
