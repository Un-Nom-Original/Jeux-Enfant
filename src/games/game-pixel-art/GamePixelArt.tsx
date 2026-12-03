import { useState } from 'react';
import confetti from 'canvas-confetti';
import { Eraser, Palette, Save, Trash2, Undo2 } from 'lucide-react';
import { useSound } from '../../context/SoundContext';
import { PALETTE_KEYS, PIXEL_PALETTE, PIXEL_TEMPLATES } from './templates';

const GALLERY_KEY = 'jeux-enfant:pixel-art:gallery:v1';

interface SavedArtwork {
  id: number;
  size: 8 | 12;
  grid: string[][];
}

function emptyGrid(size: 8 | 12): string[][] {
  return Array.from({ length: size }, () => Array<string>(size).fill('.'));
}

function cloneGrid(g: string[][]): string[][] {
  return g.map((r) => [...r]);
}

function loadGallery(): SavedArtwork[] {
  try {
    const raw = localStorage.getItem(GALLERY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function GamePixelArt() {
  const { playClick, playMerge, playWin } = useSound();

  const [mode, setMode] = useState<'template' | 'free'>('template');
  const [freeSize, setFreeSize] = useState<8 | 12>(8);
  const [templateIdx, setTemplateIdx] = useState(0);
  const [grid, setGrid] = useState<string[][]>(() => emptyGrid(8));
  const [history, setHistory] = useState<string[][][]>([]);
  const [selectedColor, setSelectedColor] = useState<string>('R');
  const [isPainting, setIsPainting] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const [gallery, setGallery] = useState<SavedArtwork[]>(() => loadGallery());
  const [savedNotice, setSavedNotice] = useState(false);

  const activeSize: 8 | 12 = mode === 'template' ? 8 : freeSize;
  const template = PIXEL_TEMPLATES[templateIdx];

  const countProgress = (currentGrid: string[][]): { matched: number; total: number } => {
    if (currentGrid.length !== 8) return { matched: 0, total: 1 };
    let matched = 0;
    let total = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const expected = template.rows[r][c];
        if (expected !== '.') {
          total++;
          if (currentGrid[r][c] === expected) matched++;
        }
      }
    }
    return { matched, total };
  };

  const paintCell = (r: number, c: number, saveSnapshot = false) => {
    setGrid((prev) => {
      if (prev[r][c] === selectedColor) return prev;
      if (saveSnapshot) {
        setHistory((h) => [...h.slice(-24), cloneGrid(prev)]);
      }
      const next = cloneGrid(prev);
      next[r][c] = selectedColor;

      if (mode === 'template') {
        const { matched, total } = countProgress(next);
        if (matched === total && !celebrated) {
          setCelebrated(true);
          playWin();
          try {
            confetti({ particleCount: 95, spread: 80, origin: { y: 0.55 } });
          } catch {
            // Ignore confetti
          }
        } else if (selectedColor !== '.' && template.rows[r][c] === selectedColor) {
          playMerge(32);
        }
      }
      return next;
    });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    playClick();
    const prevGrid = history[history.length - 1];
    setGrid(prevGrid);
    setHistory((h) => h.slice(0, -1));
    setCelebrated(false);
  };

  const handleSaveToGallery = () => {
    playWin();
    const artwork: SavedArtwork = {
      id: Date.now(),
      size: activeSize,
      grid: cloneGrid(grid),
    };
    const nextGallery = [artwork, ...gallery].slice(0, 8);
    setGallery(nextGallery);
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(nextGallery));
    } catch {
      // Ignore storage
    }
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleDeleteArtwork = (id: number) => {
    playClick();
    const next = gallery.filter((a) => a.id !== id);
    setGallery(next);
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage
    }
  };

  const { matched, total } = countProgress(grid);
  const pct = total > 0 ? Math.round((matched / total) * 100) : 0;

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-amber-950">
            🎨 Pixel Art
          </h2>
          <p className="text-xs font-bold text-amber-800/70">
            {mode === 'template'
              ? 'Reproduis le modèle pixel par pixel !'
              : `Dessin libre (${freeSize}×${freeSize}) — sauvegarde tes œuvres dans la galerie !`}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-2xl bg-amber-100 p-1 border border-amber-200">
            <button
              type="button"
              onClick={() => {
                playClick();
                setMode('template');
                setGrid(emptyGrid(8));
                setHistory([]);
                setCelebrated(false);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                mode === 'template' ? 'bg-white text-orange-600 shadow-xs' : 'text-amber-900/75'
              }`}
            >
              Modèles
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                setMode('free');
                setGrid(emptyGrid(freeSize));
                setHistory([]);
                setCelebrated(false);
              }}
              className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                mode === 'free' ? 'bg-white text-purple-600 shadow-xs' : 'text-amber-900/75'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              Libre
            </button>
          </div>

          <button
            type="button"
            disabled={history.length === 0}
            onClick={handleUndo}
            aria-label="Annuler le dernier coup"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-950 hover:bg-amber-200 disabled:opacity-40 active:scale-95 transition"
          >
            <Undo2 className="h-4 w-4 text-orange-600" />
          </button>

          <button
            type="button"
            onClick={handleSaveToGallery}
            aria-label="Sauvegarder dans ma galerie"
            title="Sauvegarder dans ma galerie"
            className="flex h-10 items-center gap-1 rounded-xl bg-emerald-500 px-3 text-xs font-extrabold text-white hover:bg-emerald-600 active:scale-95 transition"
          >
            <Save className="h-4 w-4" />
            <span className="hidden sm:inline">{savedNotice ? 'Sauvé ✓' : 'Sauver'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              setHistory((h) => [...h.slice(-24), cloneGrid(grid)]);
              setGrid(emptyGrid(activeSize));
              setCelebrated(false);
            }}
            aria-label="Effacer tout"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-700 hover:bg-rose-200 active:scale-95 transition"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Sélecteur de modèles OU taille 8x8 / 12x12 en mode libre */}
      {mode === 'template' ? (
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {PIXEL_TEMPLATES.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  playClick();
                  setTemplateIdx(idx);
                  setGrid(emptyGrid(8));
                  setHistory([]);
                  setCelebrated(false);
                }}
                className={`h-10 rounded-xl px-3 text-xs font-extrabold transition ${
                  idx === templateIdx
                    ? 'bg-amber-400 text-amber-950 shadow-xs'
                    : 'bg-white text-amber-900/75 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                {t.icon} {t.name}
              </button>
            ))}
          </div>
          <span className="rounded-xl bg-emerald-100 px-3 py-1.5 font-display text-sm font-bold text-emerald-900">
            {pct} %
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          {([8, 12] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => {
                playClick();
                setFreeSize(sz);
                setGrid(emptyGrid(sz));
                setHistory([]);
              }}
              className={`h-10 rounded-xl px-4 text-xs font-extrabold transition ${
                freeSize === sz
                  ? 'bg-purple-500 text-white shadow-xs'
                  : 'bg-white text-purple-900 border border-purple-200'
              }`}
            >
              Grille {sz}×{sz}
            </button>
          ))}
        </div>
      )}

      {/* Zone Modèle + Toile interactive */}
      <div className="flex w-full flex-col md:flex-row items-center justify-center gap-5">
        {mode === 'template' && (
          <div className="flex flex-col items-center gap-2 rounded-3xl bg-white p-4 shadow-sm border-2 border-amber-200">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800/70">
              Modèle : {template.name}
            </span>
            <div className="grid grid-cols-8 gap-0.5 rounded-xl bg-stone-200 p-1 w-36 h-36 sm:w-44 sm:h-44">
              {template.rows.map((row, r) =>
                row.split('').map((ch, c) => (
                  <div
                    key={`${r}-${c}`}
                    style={{
                      backgroundColor: ch === '.' ? '#F8FAFC' : PIXEL_PALETTE[ch],
                    }}
                    className="rounded-xs"
                  />
                ))
              )}
            </div>
          </div>
        )}

        {/* Toile tactile */}
        <div
          onPointerUp={() => setIsPainting(false)}
          onPointerLeave={() => setIsPainting(false)}
          style={{
            touchAction: 'none',
            gridTemplateColumns: `repeat(${activeSize}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${activeSize}, minmax(0, 1fr))`,
          }}
          className="grid aspect-square w-full max-w-[min(86vw,380px)] gap-1 rounded-3xl bg-stone-200 p-2.5 shadow-md border-4 border-amber-300 select-none"
        >
          {grid.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setIsPainting(true);
                  paintCell(r, c, true);
                }}
                onPointerEnter={() => {
                  if (isPainting) paintCell(r, c);
                }}
                style={{
                  backgroundColor: cell === '.' ? '#FFFFFF' : PIXEL_PALETTE[cell],
                }}
                aria-label={`Case ${r + 1}, ${c + 1}`}
                className="h-full w-full min-h-0 min-w-0 rounded-sm border border-stone-200/70"
              />
            ))
          )}
        </div>
      </div>

      {/* Palette de couleurs */}
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-3xl bg-white p-3 shadow-sm border-2 border-amber-200">
        {PALETTE_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              playClick();
              setSelectedColor(key);
            }}
            style={{ backgroundColor: PIXEL_PALETTE[key] }}
            aria-label={`Couleur ${key}`}
            className={`h-11 w-11 rounded-2xl border-2 transition active:scale-90 ${
              selectedColor === key
                ? 'border-amber-950 scale-110 ring-3 ring-amber-300'
                : 'border-stone-300'
            }`}
          />
        ))}
        <button
          type="button"
          onClick={() => {
            playClick();
            setSelectedColor('.');
          }}
          aria-label="Gomme"
          className={`flex h-11 w-11 items-center justify-center rounded-2xl border-2 bg-stone-100 text-stone-700 transition active:scale-90 ${
            selectedColor === '.'
              ? 'border-amber-950 scale-110 ring-3 ring-amber-300'
              : 'border-stone-300'
          }`}
        >
          <Eraser className="h-5 w-5" />
        </button>
      </div>

      {/* Ma Galerie sauvegardée */}
      {gallery.length > 0 && (
        <div className="w-full rounded-3xl bg-white p-4 shadow-sm border-2 border-amber-200">
          <p className="font-display text-sm font-bold text-amber-950 mb-2.5">
            🖼️ Ma Galerie ({gallery.length} dessin{gallery.length > 1 ? 's' : ''})
          </p>
          <div className="flex flex-wrap gap-3">
            {gallery.map((art) => (
              <div key={art.id} className="relative group">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setMode('free');
                    setFreeSize(art.size);
                    setGrid(cloneGrid(art.grid));
                    setHistory([]);
                  }}
                  style={{
                    gridTemplateColumns: `repeat(${art.size}, minmax(0, 1fr))`,
                  }}
                  className="grid h-16 w-16 gap-px rounded-xl bg-stone-200 p-1 border-2 border-amber-200 hover:border-orange-400 transition"
                  title="Rouvrir ce dessin"
                >
                  {art.grid.map((r, ri) =>
                    r.map((cell, ci) => (
                      <span
                        key={`${ri}-${ci}`}
                        style={{
                          backgroundColor: cell === '.' ? '#FFFFFF' : PIXEL_PALETTE[cell],
                        }}
                      />
                    ))
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteArtwork(art.id)}
                  aria-label="Supprimer ce dessin"
                  className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-xs"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default GamePixelArt;
