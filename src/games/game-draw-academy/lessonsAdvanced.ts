import type { DrawLesson } from './types';
import {
  contourShadingArcs,
  hatchEllipse,
  hatchPolygon,
  sampleQuadPoints,
  shadedRegion,
} from './shadingHelpers';

const PAPER_SUPPLIES_GRAPHITE = [
  'Crayon HB (esquisse)',
  'Crayon 2B ou 4B (ombres)',
  'Gomme fine',
  'Estompe ou coton-tige',
];

const PAPER_SUPPLIES_INK = [
  'Crayon HB (esquisse)',
  'Crayon 2B (hachures)',
  'Feutre fin noir (optionnel)',
  'Gomme fine',
];

// =========================================================
// 1. LOUP DE LA FORÊT (Animaux — Niveau 4 Maître, 9 étapes)
// =========================================================
const wolfRightEarShadow = [
  { x: 60, y: 26 },
  { x: 70, y: 12 },
  { x: 70, y: 31 },
  { x: 64, y: 33 },
];
const wolfLeftEarShadow = [
  { x: 30, y: 30 },
  { x: 35, y: 14 },
  { x: 40, y: 28 },
  { x: 35, y: 31 },
];
const wolfMuzzleShadow = [
  ...sampleQuadPoints(49, 44, 58, 49, 64, 55, 8),
  ...sampleQuadPoints(64, 55, 55, 62, 46, 59, 8),
  { x: 43, y: 50 },
];
const wolfNeckMidShadow = [
  ...sampleQuadPoints(57, 57, 68, 66, 75, 84, 8),
  { x: 62, y: 88 },
  ...sampleQuadPoints(62, 88, 56, 74, 50, 66, 8),
];
const wolfUnderJawShadow = [
  ...sampleQuadPoints(34, 57, 48, 65, 61, 59, 8),
  ...sampleQuadPoints(61, 59, 57, 71, 47, 73, 8),
  ...sampleQuadPoints(47, 73, 37, 68, 34, 57, 8),
];
const wolfLeftRuffShadow = [
  ...sampleQuadPoints(20, 56, 26, 71, 34, 86, 8),
  { x: 44, y: 87 },
  ...sampleQuadPoints(44, 87, 36, 71, 32, 60, 8),
];

const majesticWolf: DrawLesson = {
  id: 'majestic-wolf',
  courseId: 'animals',
  title: 'Loup de la Forêt',
  emoji: '🐺',
  difficulty: 4,
  durationMin: 15,
  skills: ['Anatomie 3/4', 'Pelage texturé', 'Hachures croisées'],
  recommendedMode: 'paper',
  lightDirection: 'top-left',
  paperSupplies: PAPER_SUPPLIES_GRAPHITE,
  personalizePrompt: 'Ajoute des sapins enneigés ou une pleine lune derrière la silhouette du loup !',
  steps: [
    {
      title: 'Sphère du crâne et axe du museau',
      instruction: 'Trace au crayon HB très léger un grand cercle pour le crâne, une croix légèrement tournée vers la droite et le repère du museau.',
      tip: 'Le loup est vu de trois quarts : la ligne verticale est décalée vers la droite du cercle.',
      phase: 'shapes',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'circle', cx: 48, cy: 43, r: 19, style: 'construction' },
        { kind: 'quadratic', x1: 50, y1: 24, cx: 56, cy: 43, x2: 52, y2: 63, style: 'construction' },
        { kind: 'line', x1: 29, y1: 42, x2: 67, y2: 44, style: 'construction' },
        { kind: 'ellipse', cx: 57, cy: 52, rx: 10, ry: 7, rotation: 10, style: 'construction' },
        { kind: 'quadratic', x1: 31, y1: 55, cx: 24, cy: 71, x2: 26, y2: 88, style: 'construction' },
        { kind: 'quadratic', x1: 64, y1: 55, cx: 74, cy: 70, x2: 78, y2: 88, style: 'construction' },
      ],
    },
    {
      title: 'Oreilles, front et silhouette du museau',
      instruction: 'Sculpte les deux oreilles pointues bien plantées sur le crâne, puis le pont du nez qui descend vers la truffe.',
      tip: 'L’oreille droite est légèrement plus étroite car elle est tournée vers l’arrière.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'cubic', x1: 38, y1: 28, cx1: 35, cy1: 18, cx2: 33, cy2: 12, x2: 31, y2: 10, style: 'outline' },
        { kind: 'cubic', x1: 31, y1: 10, cx1: 25, cy1: 18, cx2: 24, cy2: 28, x2: 28, y2: 36, style: 'outline' },
        { kind: 'quadratic', x1: 38, y1: 28, cx: 50, cy: 23, x2: 59, y2: 27, style: 'outline' },
        { kind: 'cubic', x1: 59, y1: 27, cx1: 64, cy1: 16, cx2: 69, cy2: 10, x2: 72, y2: 9, style: 'outline' },
        { kind: 'cubic', x1: 72, y1: 9, cx1: 74, cy1: 19, cx2: 72, cy2: 28, x2: 68, y2: 36, style: 'outline' },
        { kind: 'cubic', x1: 66, y1: 35, cx1: 68, cy1: 42, cx2: 66, cy2: 47, x2: 64, y2: 52, style: 'outline' },
        { kind: 'quadratic', x1: 45, y1: 45, cx: 52, cy: 48, x2: 58, y2: 51, style: 'outline' },
      ],
    },
    {
      title: 'Joues touffues, collerette et mâchoire',
      instruction: 'Dessine le pelage en pointes autour des joues, le menton solide et les larges épaules de fourrure.',
      tip: 'Casse les courbes avec de petites dents en « V » pour donner tout de suite un air sauvage.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        {
          kind: 'polyline',
          points: [
            { x: 28, y: 36 },
            { x: 22, y: 41 },
            { x: 26, y: 45 },
            { x: 18, y: 50 },
            { x: 24, y: 54 },
            { x: 17, y: 60 },
            { x: 27, y: 63 },
            { x: 22, y: 71 },
            { x: 30, y: 75 },
            { x: 26, y: 85 },
            { x: 34, y: 89 },
          ],
          style: 'outline',
        },
        {
          kind: 'polyline',
          points: [
            { x: 64, y: 52 },
            { x: 68, y: 56 },
            { x: 65, y: 60 },
            { x: 72, y: 65 },
            { x: 69, y: 70 },
            { x: 77, y: 77 },
            { x: 74, y: 84 },
            { x: 80, y: 89 },
          ],
          style: 'outline',
        },
        { kind: 'quadratic', x1: 35, y1: 57, cx: 48, cy: 65, x2: 61, y2: 58, style: 'outline' },
        { kind: 'quadratic', x1: 38, y1: 72, cx: 47, cy: 84, x2: 50, y2: 90, style: 'outline' },
        { kind: 'quadratic', x1: 63, y1: 72, cx: 56, cy: 84, x2: 52, y2: 90, style: 'outline' },
      ],
    },
    {
      title: 'Yeux perçants et truffe sculptée',
      instruction: 'Place les deux yeux en amande inclinés vers la truffe, les arcades sourcilières marquées et la truffe sombre.',
      tip: 'Le regard du loup devient intense dès que la paupière supérieure est bien épaisse et inclinée.',
      phase: 'details',
      paperTool: '2b-outline',
      strokes: [
        // Œil gauche
        { kind: 'quadratic', x1: 36, y1: 39, cx: 43, cy: 36, x2: 49, y2: 41, style: 'outline', width: 1.5 },
        { kind: 'quadratic', x1: 36, y1: 39, cx: 42, cy: 44, x2: 49, y2: 41, style: 'detail' },
        { kind: 'circle', cx: 43, cy: 40, r: 2.1, style: 'detail', fill: '#0f172a' },
        // Œil droit (plus étroit en perspective 3/4)
        { kind: 'quadratic', x1: 55, y1: 41, cx: 60, cy: 37, x2: 64, y2: 40, style: 'outline', width: 1.4 },
        { kind: 'quadratic', x1: 55, y1: 41, cx: 60, cy: 43, x2: 64, y2: 40, style: 'detail' },
        { kind: 'ellipse', cx: 60, cy: 40, rx: 1.6, ry: 1.9, style: 'detail', fill: '#0f172a' },
        // Arcades
        { kind: 'quadratic', x1: 34, y1: 36, cx: 42, cy: 32, x2: 49, y2: 36, style: 'detail', width: 1.2 },
        { kind: 'quadratic', x1: 54, y1: 36, cx: 60, cy: 33, x2: 65, y2: 36, style: 'detail', width: 1.2 },
        // Truffe
        {
          kind: 'polyline',
          points: [
            { x: 54, y: 50 },
            { x: 61, y: 49 },
            { x: 64, y: 52 },
            { x: 60, y: 56 },
            { x: 55, y: 55 },
          ],
          closed: true,
          style: 'outline',
          fill: '#1e293b',
        },
        { kind: 'quadratic', x1: 59, y1: 56, cx: 56, cy: 60, x2: 47, y2: 59, style: 'detail', width: 1.2 },
      ],
    },
    {
      title: 'Masque facial, narines et oreilles internes',
      instruction: 'Dessine les touffes claires dans les oreilles, la ligne qui sépare le masque sombre du pelage clair et les fines moustaches.',
      tip: 'Suis toujours l’arrondi du museau pour que le dessin reste bien en volume.',
      phase: 'details',
      paperTool: 'hb-light',
      strokes: [
        // Intérieur oreilles
        { kind: 'polyline', points: [{ x: 31, y: 15 }, { x: 30, y: 27 }, { x: 34, y: 25 }, { x: 33, y: 31 }], style: 'detail' },
        { kind: 'polyline', points: [{ x: 70, y: 15 }, { x: 68, y: 26 }, { x: 65, y: 24 }, { x: 63, y: 29 }], style: 'detail' },
        // Masque clair autour des yeux et joues
        { kind: 'quadratic', x1: 33, y1: 34, cx: 29, cy: 46, x2: 36, y2: 57, style: 'detail', opacity: 0.7 },
        { kind: 'quadratic', x1: 49, y1: 27, cx: 48, cy: 38, x2: 47, y2: 47, style: 'detail', opacity: 0.65 },
        { kind: 'quadratic', x1: 53, y1: 28, cx: 55, cy: 37, x2: 58, y2: 48, style: 'detail', opacity: 0.65 },
        // Narines & moustaches
        { kind: 'ellipse', cx: 56, cy: 52.5, rx: 1, ry: 0.7, style: 'detail', color: '#020617' },
        { kind: 'ellipse', cx: 61.5, cy: 52, rx: 0.9, ry: 0.6, style: 'detail', color: '#020617' },
        { kind: 'quadratic', x1: 49, y1: 55, cx: 41, cy: 55, x2: 35, y2: 58, style: 'detail', width: 0.55 },
        { kind: 'quadratic', x1: 51, y1: 57, cx: 43, cy: 58, x2: 36, y2: 61, style: 'detail', width: 0.55 },
        { kind: 'quadratic', x1: 63, y1: 55, cx: 70, cy: 55, x2: 75, y2: 58, style: 'detail', width: 0.55 },
        { kind: 'quadratic', x1: 62, y1: 57.5, cx: 69, cy: 58.5, x2: 74, y2: 61.5, style: 'detail', width: 0.55 },
      ],
    },
    {
      title: 'Texture directionnelle du pelage',
      instruction: 'Ajoute des petits traits courts qui suivent le sens de pousse des poils : vers le haut sur le front, vers le bas sur la collerette.',
      tip: 'Ne fais pas des traits tous droits : courbe-les doucement en éventail !',
      phase: 'texture',
      paperTool: 'hb-light',
      strokes: [
        // Front
        { kind: 'quadratic', x1: 44, y1: 26, cx: 43, cy: 30, x2: 41, y2: 33, style: 'detail', width: 0.65, opacity: 0.75 },
        { kind: 'quadratic', x1: 49, y1: 25, cx: 49, cy: 29, x2: 48, y2: 33, style: 'detail', width: 0.65, opacity: 0.75 },
        { kind: 'quadratic', x1: 54, y1: 26, cx: 55, cy: 30, x2: 56, y2: 33, style: 'detail', width: 0.65, opacity: 0.75 },
        // Joue gauche
        { kind: 'quadratic', x1: 30, y1: 47, cx: 26, cy: 49, x2: 23, y2: 52, style: 'detail', width: 0.7, opacity: 0.75 },
        { kind: 'quadratic', x1: 32, y1: 52, cx: 28, cy: 55, x2: 24, y2: 59, style: 'detail', width: 0.7, opacity: 0.75 },
        { kind: 'quadratic', x1: 34, y1: 57, cx: 30, cy: 61, x2: 27, y2: 66, style: 'detail', width: 0.7, opacity: 0.75 },
        // Crinière du cou
        { kind: 'quadratic', x1: 40, y1: 68, cx: 38, cy: 74, x2: 36, y2: 80, style: 'detail', width: 0.75, opacity: 0.8 },
        { kind: 'quadratic', x1: 45, y1: 71, cx: 44, cy: 77, x2: 43, y2: 84, style: 'detail', width: 0.75, opacity: 0.8 },
        { kind: 'quadratic', x1: 52, y1: 72, cx: 53, cy: 78, x2: 52, y2: 85, style: 'detail', width: 0.75, opacity: 0.8 },
        { kind: 'quadratic', x1: 58, y1: 70, cx: 60, cy: 76, x2: 62, y2: 83, style: 'detail', width: 0.75, opacity: 0.8 },
        { kind: 'quadratic', x1: 65, y1: 66, cx: 68, cy: 72, x2: 71, y2: 79, style: 'detail', width: 0.75, opacity: 0.8 },
        // Pont du nez
        { kind: 'line', x1: 49, y1: 43, x2: 52, y2: 47, style: 'detail', width: 0.6, opacity: 0.65 },
        { kind: 'line', x1: 53, y1: 42, x2: 56, y2: 46, style: 'detail', width: 0.6, opacity: 0.65 },
        { kind: 'line', x1: 57, y1: 44, x2: 60, y2: 47, style: 'detail', width: 0.6, opacity: 0.65 },
      ],
    },
    {
      title: 'Valeurs moyennes (lumière en haut à gauche)',
      instruction: 'Ombre au crayon 2B doux le creux des oreilles, le côté droit du museau et la droite du cou en hachures parallèles.',
      tip: 'Laisse la joue gauche et le haut du front presque blancs : c’est là que tape la lumière !',
      phase: 'shading',
      paperTool: '2b-shading',
      strokes: [
        ...shadedRegion(wolfRightEarShadow, { fill: '#475569', fillOpacity: 0.24, hatchSpacing: 2.3, hatchAngle: -55, hatchOpacity: 0.5 }),
        ...shadedRegion(wolfLeftEarShadow, { fill: '#475569', fillOpacity: 0.18, hatchSpacing: 2.6, hatchAngle: 65, hatchOpacity: 0.45 }),
        ...shadedRegion(wolfMuzzleShadow, { fill: '#475569', fillOpacity: 0.2, hatchSpacing: 2.4, hatchAngle: 35, hatchOpacity: 0.48 }),
        ...shadedRegion(wolfNeckMidShadow, { fill: '#334155', fillOpacity: 0.22, hatchSpacing: 2.5, hatchAngle: 52, hatchOpacity: 0.5 }),
      ],
    },
    {
      title: 'Ombres profondes en hachures croisées',
      instruction: 'Renforce sous la mâchoire et le creux gauche de la collerette avec des hachures croisées pour faire ressortir le menton.',
      tip: 'Croise tes traits à 45° et -45° sans écraser la mine : garde le grain du papier.',
      phase: 'shading',
      paperTool: 'crosshatch',
      strokes: [
        ...shadedRegion(wolfUnderJawShadow, {
          fill: '#1e293b',
          fillOpacity: 0.28,
          hatchSpacing: 2.4,
          hatchAngle: 40,
          crossAngle: -40,
          hatchColor: '#1e293b',
          hatchOpacity: 0.58,
        }),
        ...shadedRegion(wolfLeftRuffShadow, {
          fill: '#334155',
          fillOpacity: 0.2,
          hatchSpacing: 2.8,
          hatchAngle: 62,
          crossAngle: 12,
          hatchOpacity: 0.5,
        }),
        ...contourShadingArcs(48, 42, 16, 15, -35, 35, 3, 2.2, { color: '#334155', opacity: 0.4 }),
      ],
    },
    {
      title: 'Éclats de lumière et touches finales',
      instruction: 'Avec la pointe de ta gomme (ou un crayon blanc), dégage deux petits reflets brillants dans les yeux, sur la truffe et la joue éclairée.',
      tip: 'Un minuscule point blanc dans chaque œil donne immédiatement vie à ton loup !',
      phase: 'highlights',
      paperTool: 'eraser-highlight',
      strokes: [
        { kind: 'circle', cx: 42.2, cy: 39.2, r: 0.9, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'circle', cx: 59.3, cy: 39.3, r: 0.75, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'ellipse', cx: 57.5, cy: 50.6, rx: 1.9, ry: 0.7, rotation: -12, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'quadratic', x1: 31, y1: 12, cx: 28, cy: 22, x2: 28, y2: 33, style: 'highlight', width: 1.0, opacity: 0.85 },
        { kind: 'quadratic', x1: 35, y1: 32, cx: 44, cy: 27, x2: 51, y2: 29, style: 'highlight', width: 0.95, opacity: 0.85 },
        { kind: 'quadratic', x1: 24, y1: 48, cx: 22, cy: 55, x2: 27, y2: 61, style: 'highlight', width: 0.9, opacity: 0.8 },
      ],
    },
  ],
};

// =========================================================
// 2. CHOUETTE HARFANG (Animaux — Niveau 3 Artiste, 8 étapes)
// =========================================================
const owlWingShadow = [
  ...sampleQuadPoints(57, 37, 68, 48, 63, 70, 8),
  ...sampleQuadPoints(63, 70, 56, 62, 54, 48, 8),
];
const owlUnderChinShadow = [
  ...sampleQuadPoints(39, 36, 50, 42, 60, 36, 8),
  ...sampleQuadPoints(60, 36, 51, 45, 39, 36, 8),
];
const owlBranchShadow = [
  ...sampleQuadPoints(12, 74, 48, 72, 90, 68, 8),
  ...sampleQuadPoints(90, 68, 88, 74, 88, 75, 4),
  ...sampleQuadPoints(88, 75, 48, 80, 14, 80, 8),
];

const snowyOwl: DrawLesson = {
  id: 'snowy-owl',
  courseId: 'animals',
  title: 'Chouette Harfang',
  emoji: '🦉',
  difficulty: 3,
  durationMin: 12,
  skills: ['Plumage en écailles', 'Expression', 'Ombre cylindrique'],
  recommendedMode: 'paper',
  lightDirection: 'top-left',
  paperSupplies: PAPER_SUPPLIES_GRAPHITE,
  personalizePrompt: 'Ajoute des flocons de neige, la lune ou une forêt brumeuse en arrière-plan !',
  steps: [
    {
      title: 'Ovales du corps et axe de la branche',
      instruction: 'Esquisse la tête en ovale large, le corps en goutte posé en oblique et la ligne de la branche.',
      tip: 'Garde tes traits HB très fins : ils disparaîtront sous le plumage.',
      phase: 'shapes',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'ellipse', cx: 49, cy: 27, rx: 13.5, ry: 11, style: 'construction' },
        { kind: 'ellipse', cx: 50, cy: 55, rx: 16, ry: 21, rotation: -6, style: 'construction' },
        { kind: 'quadratic', x1: 10, y1: 75, cx: 48, cy: 71, x2: 92, y2: 67, style: 'construction' },
      ],
    },
    {
      title: 'Disque facial et ailes repliées',
      instruction: 'Dessine le grand disque rond du visage, les ailes courbes collées au corps et les plumes de la queue qui dépassent sous la branche.',
      tip: 'Les ailes dessinent un bel arc de cercle symétrique de chaque côté du poitrail.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'cubic', x1: 35, y1: 27, cx1: 36, cy1: 14, cx2: 62, cy2: 14, x2: 63, y2: 27, style: 'outline' },
        { kind: 'cubic', x1: 35, y1: 27, cx1: 36, cy1: 38, cx2: 62, cy2: 38, x2: 63, y2: 27, style: 'outline' },
        // Aile gauche et droite
        { kind: 'cubic', x1: 37, y1: 34, cx1: 28, cy1: 48, cx2: 31, cy2: 64, x2: 38, y2: 72, style: 'outline' },
        { kind: 'quadratic', x1: 39, y1: 40, cx: 39, cy: 56, x2: 43, y2: 69, style: 'outline' },
        { kind: 'cubic', x1: 61, y1: 34, cx1: 70, cy1: 48, cx2: 67, cy2: 64, x2: 59, y2: 72, style: 'outline' },
        { kind: 'quadratic', x1: 58, y1: 40, cx: 58, cy: 56, x2: 54, y2: 69, style: 'outline' },
        // Poitrail et queue
        { kind: 'quadratic', x1: 42, y1: 70, cx: 50, cy: 73, x2: 56, y2: 70, style: 'outline' },
        { kind: 'polyline', points: [{ x: 52, y: 76 }, { x: 58, y: 90 }, { x: 64, y: 89 }, { x: 60, y: 74 }], style: 'outline' },
        { kind: 'line', x1: 56, y1: 77, x2: 61, y2: 89, style: 'detail' },
      ],
    },
    {
      title: 'Branche noueuse et serres agrippées',
      instruction: 'Épaissis la branche avec des bosses naturelles et un petit rameau à droite, puis dessine les serres velues posées dessus.',
      tip: 'Les serres de la chouette harfang sont couvertes de petites plumes blanches !',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'cubic', x1: 10, y1: 73, cx1: 34, cy1: 70, cx2: 66, cy2: 69, x2: 92, y2: 65, style: 'outline' },
        { kind: 'cubic', x1: 12, y1: 80, cx1: 36, cy1: 79, cx2: 66, cy2: 76, x2: 90, y2: 73, style: 'outline' },
        { kind: 'quadratic', x1: 74, y1: 68, cx: 79, cy: 58, x2: 87, y2: 53, style: 'outline' },
        { kind: 'quadratic', x1: 77, y1: 68, cx: 81, cy: 61, x2: 88, y2: 56, style: 'detail' },
        // Serres
        { kind: 'ellipse', cx: 44, cy: 71, rx: 4, ry: 2.8, style: 'outline', fill: '#f8fafc' },
        { kind: 'ellipse', cx: 54, cy: 70.5, rx: 4, ry: 2.8, style: 'outline', fill: '#f8fafc' },
        { kind: 'arc', cx: 42, cy: 72.5, rx: 1.5, ry: 2, startDeg: -20, endDeg: 140, style: 'detail', width: 1.2 },
        { kind: 'arc', cx: 45, cy: 72.8, rx: 1.5, ry: 2, startDeg: -20, endDeg: 140, style: 'detail', width: 1.2 },
        { kind: 'arc', cx: 52, cy: 72, rx: 1.5, ry: 2, startDeg: -20, endDeg: 140, style: 'detail', width: 1.2 },
        { kind: 'arc', cx: 55, cy: 72, rx: 1.5, ry: 2, startDeg: -20, endDeg: 140, style: 'detail', width: 1.2 },
      ],
    },
    {
      title: 'Yeux dorés et bec crochu',
      instruction: 'Dessine deux grands yeux concentrés sous un sourcil en « V » et le bec triangulaire courbé vers le bas.',
      tip: 'C’est le sourcil en V qui donne son air sage et vigilant à la chouette.',
      phase: 'details',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'circle', cx: 43.5, cy: 26, r: 4.1, style: 'outline', fill: '#f59e0b', fillOpacity: 0.45 },
        { kind: 'circle', cx: 54.5, cy: 26, r: 4.1, style: 'outline', fill: '#f59e0b', fillOpacity: 0.45 },
        { kind: 'circle', cx: 43.5, cy: 26, r: 2.1, style: 'detail', fill: '#0f172a' },
        { kind: 'circle', cx: 54.5, cy: 26, r: 2.1, style: 'detail', fill: '#0f172a' },
        { kind: 'quadratic', x1: 37, y1: 22, cx: 43, cy: 21, x2: 49, y2: 26, style: 'outline', width: 1.3 },
        { kind: 'quadratic', x1: 61, y1: 22, cx: 55, cy: 21, x2: 49, y2: 26, style: 'outline', width: 1.3 },
        {
          kind: 'polyline',
          points: [
            { x: 47.2, y: 27.5 },
            { x: 50.8, y: 27.5 },
            { x: 49, y: 33.2 },
          ],
          closed: true,
          style: 'outline',
          fill: '#334155',
          fillOpacity: 0.85,
        },
        { kind: 'arc', cx: 43.5, cy: 26, rx: 6.5, ry: 6.2, startDeg: 95, endDeg: 250, style: 'detail', opacity: 0.55 },
        { kind: 'arc', cx: 54.5, cy: 26, rx: 6.5, ry: 6.2, startDeg: -70, endDeg: 85, style: 'detail', opacity: 0.55 },
      ],
    },
    {
      title: 'Plumage en écailles sur le poitrail et les ailes',
      instruction: 'Dessine de petites vagues régulières en quinconce sur le ventre et des plumes allongées sur les ailes.',
      tip: 'Chaque écaille est un petit sourire espacé : ne surcharge pas pour garder la chouette blanche.',
      phase: 'texture',
      paperTool: 'hb-light',
      strokes: [
        // Rangées poitrail
        { kind: 'arc', cx: 46, cy: 44, rx: 2.2, ry: 1.3, startDeg: 10, endDeg: 170, style: 'detail', width: 0.75 },
        { kind: 'arc', cx: 52, cy: 44, rx: 2.2, ry: 1.3, startDeg: 10, endDeg: 170, style: 'detail', width: 0.75 },
        { kind: 'arc', cx: 43, cy: 50, rx: 2.4, ry: 1.4, startDeg: 10, endDeg: 170, style: 'detail', width: 0.75 },
        { kind: 'arc', cx: 49, cy: 50, rx: 2.4, ry: 1.4, startDeg: 10, endDeg: 170, style: 'detail', width: 0.75 },
        { kind: 'arc', cx: 54.5, cy: 50, rx: 2.1, ry: 1.3, startDeg: 10, endDeg: 170, style: 'detail', width: 0.75 },
        { kind: 'arc', cx: 46, cy: 56, rx: 2.4, ry: 1.4, startDeg: 10, endDeg: 170, style: 'detail', width: 0.75 },
        { kind: 'arc', cx: 52, cy: 56, rx: 2.4, ry: 1.4, startDeg: 10, endDeg: 170, style: 'detail', width: 0.75 },
        { kind: 'arc', cx: 48, cy: 62, rx: 2.4, ry: 1.3, startDeg: 10, endDeg: 170, style: 'detail', width: 0.75 },
        { kind: 'arc', cx: 53, cy: 62, rx: 2.1, ry: 1.2, startDeg: 10, endDeg: 170, style: 'detail', width: 0.75 },
        // Motifs ailes
        { kind: 'line', x1: 33, y1: 48, x2: 37, y2: 49, style: 'detail', width: 0.9 },
        { kind: 'line', x1: 32, y1: 54, x2: 37, y2: 55, style: 'detail', width: 0.9 },
        { kind: 'line', x1: 34, y1: 60, x2: 39, y2: 61, style: 'detail', width: 0.9 },
        { kind: 'line', x1: 64, y1: 48, x2: 60, y2: 49, style: 'detail', width: 0.9 },
        { kind: 'line', x1: 65, y1: 54, x2: 59, y2: 55, style: 'detail', width: 0.9 },
        { kind: 'line', x1: 63, y1: 60, x2: 58, y2: 61, style: 'detail', width: 0.9 },
      ],
    },
    {
      title: 'Écorce et aiguilles de pin',
      instruction: 'Ajoute des lignes de bois sur la branche et un petit bouquet d’aiguilles de sapin sur le rameau de droite.',
      tip: 'Les aiguilles partent toutes en éventail d’un même point.',
      phase: 'texture',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'quadratic', x1: 16, y1: 76, cx: 28, cy: 74, x2: 36, y2: 76, style: 'detail', width: 0.7 },
        { kind: 'quadratic', x1: 62, y1: 72, cx: 74, cy: 70, x2: 84, y2: 70, style: 'detail', width: 0.7 },
        { kind: 'line', x1: 82, y1: 56, x2: 78, y2: 47, style: 'color', color: '#15803d', width: 0.8 },
        { kind: 'line', x1: 82, y1: 56, x2: 83, y2: 45, style: 'color', color: '#15803d', width: 0.8 },
        { kind: 'line', x1: 82, y1: 56, x2: 89, y2: 48, style: 'color', color: '#15803d', width: 0.8 },
        { kind: 'line', x1: 86, y1: 54, x2: 92, y2: 50, style: 'color', color: '#15803d', width: 0.8 },
        { kind: 'line', x1: 86, y1: 54, x2: 91, y2: 58, style: 'color', color: '#15803d', width: 0.8 },
      ],
    },
    {
      title: 'Ombres courbes du corps et de la branche',
      instruction: 'Ombre l’aile droite, le dessous de la tête et la partie inférieure de la branche en hachures régulières.',
      tip: 'Utilise des arcs courbes sur le ventre pour que la chouette ait l’air bien ronde.',
      phase: 'shading',
      paperTool: '2b-shading',
      strokes: [
        ...shadedRegion(owlWingShadow, { fill: '#475569', fillOpacity: 0.22, hatchSpacing: 2.5, hatchAngle: 62, hatchOpacity: 0.5 }),
        ...shadedRegion(owlUnderChinShadow, { fill: '#334155', fillOpacity: 0.26, hatchSpacing: 2.2, hatchAngle: 15, hatchOpacity: 0.55 }),
        ...shadedRegion(owlBranchShadow, { fill: '#334155', fillOpacity: 0.28, hatchSpacing: 2.6, hatchAngle: -10, crossAngle: 50, hatchOpacity: 0.55 }),
        ...contourShadingArcs(50, 54, 15, 19, -20, 65, 3, 2.5, { opacity: 0.4 }),
      ],
    },
    {
      title: 'Reflets des yeux et éclat du plumage blanc',
      instruction: 'Ajoute les étincelles blanches dans les iris dorés et illumine le haut de l’aile gauche tourné vers le soleil.',
      tip: 'Garde le côté gauche de la chouette bien clair pour créer un fort contraste avec la branche sombre !',
      phase: 'highlights',
      paperTool: 'eraser-highlight',
      strokes: [
        { kind: 'circle', cx: 42.6, cy: 25.1, r: 1.0, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'circle', cx: 53.6, cy: 25.1, r: 1.0, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'line', x1: 48.2, y1: 28.4, x2: 48.7, y2: 31.2, style: 'highlight', width: 0.85 },
        { kind: 'quadratic', x1: 35, y1: 37, cx: 31, cy: 49, x2: 33, y2: 63, style: 'highlight', width: 1.1 },
        { kind: 'quadratic', x1: 38, y1: 18, cx: 46, cy: 15, x2: 53, y2: 16, style: 'highlight', width: 1.0 },
      ],
    },
  ],
};

// =========================================================
// 3. HÉROS MANGA (Personnages — Niveau 4 Maître, 9 étapes)
// =========================================================
const mangaHairShadow = [
  ...sampleQuadPoints(47, 25, 62, 22, 74, 38, 8),
  { x: 69, y: 49 },
  ...sampleQuadPoints(69, 49, 60, 39, 53, 35, 6),
];
const mangaNeckShadow = [
  { x: 43, y: 63 },
  { x: 56, y: 61 },
  { x: 57, y: 72 },
  { x: 46, y: 74 },
];
const mangaScarfShadow = [
  ...sampleQuadPoints(29, 71, 52, 79, 77, 74, 8),
  ...sampleQuadPoints(77, 74, 72, 87, 50, 88, 8),
  { x: 26, y: 80 },
];

const mangaWarrior: DrawLesson = {
  id: 'manga-warrior',
  courseId: 'characters',
  title: 'Héros Manga',
  emoji: '⚔️',
  difficulty: 4,
  durationMin: 16,
  skills: ['Méthode Loomis', 'Cheveux dynamiques', 'Ombres cel-shading'],
  recommendedMode: 'paper',
  lightDirection: 'top-left',
  paperSupplies: PAPER_SUPPLIES_INK,
  personalizePrompt: 'Ajoute des lignes de vitesse manga ou un bandeau/symbole sur son écharpe !',
  steps: [
    {
      title: 'Tête Loomis et axe du visage',
      instruction: 'Trace le cercle du crâne, la ligne verticale légèrement décalée à gauche et la ligne des yeux au milieu.',
      tip: 'Dans le style manga, le menton descend en pointe douce sous le cercle.',
      phase: 'shapes',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'circle', cx: 51, cy: 38, r: 19, style: 'construction' },
        { kind: 'quadratic', x1: 48, y1: 19, cx: 45, cy: 40, x2: 47, y2: 64, style: 'construction' },
        { kind: 'line', x1: 32, y1: 43, x2: 69, y2: 42, style: 'construction' },
        { kind: 'line', x1: 33, y1: 52, x2: 67, y2: 51, style: 'construction' },
      ],
    },
    {
      title: 'Mâchoire, oreille, cou et écharpe',
      instruction: 'Dessine le menton dynamique, l’oreille droite, le cou solide et le grand col de l’écharpe qui flotte vers la gauche.',
      tip: 'Une écharpe qui s’envole donne immédiatement une impression de mouvement épique !',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'cubic', x1: 34, y1: 38, cx1: 33, cy1: 50, cx2: 37, cy2: 58, x2: 47, y2: 64, style: 'outline' },
        { kind: 'cubic', x1: 47, y1: 64, cx1: 57, cy1: 60, cx2: 63, cy2: 53, x2: 65, y2: 42, style: 'outline' },
        { kind: 'cubic', x1: 65, y1: 41, cx1: 71, cy1: 41, cx2: 71, cy2: 51, x2: 64, y2: 53, style: 'outline' },
        { kind: 'line', x1: 43, y1: 62, x2: 43, y2: 73, style: 'outline' },
        { kind: 'line', x1: 57, y1: 60, x2: 58, y2: 73, style: 'outline' },
        // Écharpe
        { kind: 'cubic', x1: 28, y1: 72, cx1: 48, cy1: 77, cx2: 65, cy2: 74, x2: 75, y2: 69, style: 'outline' },
        { kind: 'cubic', x1: 26, y1: 81, cx1: 48, cy1: 88, cx2: 66, cy2: 86, x2: 77, y2: 78, style: 'outline' },
        { kind: 'cubic', x1: 28, y1: 72, cx1: 18, cy1: 75, cx2: 12, cy2: 81, x2: 9, y2: 88, style: 'outline' },
        { kind: 'cubic', x1: 26, y1: 81, cx1: 20, cy1: 85, cx2: 16, cy2: 89, x2: 15, y2: 91, style: 'outline' },
      ],
    },
    {
      title: 'Mèches de cheveux manga en volume',
      instruction: 'Ajoute des grandes mèches en pointes recourbées qui partent toutes du sommet du crâne et balayent le front.',
      tip: 'Les cheveux dépassent largement du cercle guide de la tête !',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Frange avant
        { kind: 'quadratic', x1: 37, y1: 25, cx: 29, cy: 36, x2: 33, y2: 46, style: 'outline' },
        { kind: 'quadratic', x1: 33, y1: 46, cx: 36, cy: 37, x2: 41, y2: 32, style: 'outline' },
        { kind: 'quadratic', x1: 41, y1: 32, cx: 40, cy: 40, x2: 45, y2: 47, style: 'outline' },
        { kind: 'quadratic', x1: 45, y1: 47, cx: 46, cy: 36, x2: 50, y2: 31, style: 'outline' },
        { kind: 'quadratic', x1: 50, y1: 31, cx: 54, cy: 38, x2: 57, y2: 44, style: 'outline' },
        { kind: 'quadratic', x1: 57, y1: 44, cx: 58, cy: 35, x2: 63, y2: 30, style: 'outline' },
        // Volume arrière et pointes au vent
        { kind: 'cubic', x1: 37, y1: 25, cx1: 29, cy1: 22, cx2: 24, cy2: 26, x2: 22, y2: 29, style: 'outline' },
        { kind: 'cubic', x1: 22, y1: 29, cx1: 28, cy1: 30, cx2: 29, cy2: 33, x2: 31, y2: 38, style: 'outline' },
        { kind: 'cubic', x1: 37, y1: 25, cx1: 40, cy1: 12, cx2: 52, cy2: 9, x2: 62, y2: 12, style: 'outline' },
        { kind: 'cubic', x1: 62, y1: 12, cx1: 71, cy1: 14, cx2: 78, cy2: 20, x2: 83, y2: 22, style: 'outline' },
        { kind: 'quadratic', x1: 83, y1: 22, cx: 74, cy: 26, x2: 70, y2: 28, style: 'outline' },
        { kind: 'cubic', x1: 70, y1: 28, cx1: 77, cy1: 31, cx2: 81, cy2: 37, x2: 84, y2: 41, style: 'outline' },
        { kind: 'quadratic', x1: 84, y1: 41, cx: 75, cy: 40, x2: 70, y2: 42, style: 'outline' },
        { kind: 'quadratic', x1: 70, y1: 42, cx: 75, cy: 49, x2: 73, y2: 56, style: 'outline' },
        { kind: 'quadratic', x1: 73, y1: 56, cx: 68, cy: 52, x2: 65, y2: 50, style: 'outline' },
      ],
    },
    {
      title: 'Regard manga déterminé',
      instruction: 'Dessine les cils supérieurs épais et inclinés, les grands iris ovales, les sourcils fermes, un petit nez fin et un sourire confiant.',
      tip: 'L’œil gauche est un peu plus étroit que le droit à cause de la perspective 3/4.',
      phase: 'details',
      paperTool: '2b-outline',
      strokes: [
        // Sourcils
        { kind: 'line', x1: 36, y1: 41, x2: 44, y2: 43, style: 'outline', width: 1.5 },
        { kind: 'line', x1: 51, y1: 43, x2: 62, y2: 40, style: 'outline', width: 1.6 },
        // Œil gauche
        { kind: 'quadratic', x1: 36, y1: 45, cx: 40, cy: 43, x2: 44, y2: 45.5, style: 'outline', width: 1.9 },
        { kind: 'ellipse', cx: 40.2, cy: 47.4, rx: 2.2, ry: 2.7, style: 'detail', fill: '#334155', fillOpacity: 0.65 },
        { kind: 'circle', cx: 40.2, cy: 47.4, r: 1.1, style: 'detail', fill: '#0f172a' },
        { kind: 'quadratic', x1: 37, y1: 50, cx: 40, cy: 50.8, x2: 43.5, y2: 50, style: 'detail', width: 0.9 },
        // Œil droit
        { kind: 'quadratic', x1: 51.5, y1: 45.5, cx: 56.5, cy: 42.5, x2: 62.5, y2: 45, style: 'outline', width: 2.0 },
        { kind: 'ellipse', cx: 56.5, cy: 47.3, rx: 2.8, ry: 2.9, style: 'detail', fill: '#334155', fillOpacity: 0.65 },
        { kind: 'circle', cx: 56.5, cy: 47.3, r: 1.3, style: 'detail', fill: '#0f172a' },
        { kind: 'quadratic', x1: 52.5, y1: 50, cx: 56.5, cy: 51, x2: 61, y2: 49.8, style: 'detail', width: 0.9 },
        // Nez & bouche
        { kind: 'polyline', points: [{ x: 46, y: 51 }, { x: 44.8, y: 54 }, { x: 46.8, y: 54.4 }], style: 'detail' },
        { kind: 'quadratic', x1: 43.5, y1: 58.2, cx: 47.5, cy: 59, x2: 52.5, y2: 57.5, style: 'detail', width: 1.2 },
      ],
    },
    {
      title: 'Épaulière, veste et broche',
      instruction: 'Complète les épaules du héros avec son armure légère, les revers de sa veste et une broche ronde qui retient l’écharpe.',
      tip: 'Les plis de l’écharpe s’enroulent autour de la broche.',
      phase: 'details',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'quadratic', x1: 22, y1: 86, cx: 18, cy: 89, x2: 18, y2: 92, style: 'outline' },
        { kind: 'quadratic', x1: 77, y1: 78, cx: 83, cy: 83, x2: 86, y2: 92, style: 'outline' },
        { kind: 'cubic', x1: 68, y1: 76, cx1: 76, cy1: 73, cx2: 84, cy2: 77, x2: 87, y2: 85, style: 'outline' },
        { kind: 'quadratic', x1: 37, y1: 86, cx: 44, cy: 89, x2: 49, y2: 92, style: 'outline' },
        { kind: 'quadratic', x1: 64, y1: 85, cx: 58, cy: 89, x2: 54, y2: 92, style: 'outline' },
        { kind: 'circle', cx: 61, cy: 76, r: 3.1, style: 'outline', fill: '#f59e0b', fillOpacity: 0.6 },
        { kind: 'circle', cx: 61, cy: 76, r: 1.4, style: 'detail' },
      ],
    },
    {
      title: 'Détails des mèches et plis de l’écharpe',
      instruction: 'Trace des lignes souples à l’intérieur des cheveux pour séparer les mèches et quelques plis sur le tissu de l’écharpe.',
      tip: 'Ces lignes fines rendent la coiffure super fluide !',
      phase: 'texture',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'quadratic', x1: 50, y1: 13, cx: 41, cy: 20, x2: 37, y2: 29, style: 'detail', width: 0.7 },
        { kind: 'quadratic', x1: 54, y1: 13, cx: 52, cy: 22, x2: 50, y2: 31, style: 'detail', width: 0.7 },
        { kind: 'quadratic', x1: 60, y1: 14, cx: 64, cy: 22, x2: 63, y2: 30, style: 'detail', width: 0.7 },
        { kind: 'quadratic', x1: 66, y1: 18, cx: 74, cy: 20, x2: 79, y2: 22, style: 'detail', width: 0.7 },
        { kind: 'quadratic', x1: 31, y1: 76, cx: 45, cy: 82, x2: 56, y2: 80, style: 'detail', width: 0.8 },
        { kind: 'quadratic', x1: 21, y1: 77, cx: 17, cy: 81, x2: 14, y2: 87, style: 'detail', width: 0.8 },
      ],
    },
    {
      title: 'Ombres cel-shading sur les cheveux',
      instruction: 'Pose un gris moyen régulier sur la partie droite des cheveux et dans les plis de l’écharpe.',
      tip: 'En manga, les ombres ont des bords nets bien découpés.',
      phase: 'shading',
      paperTool: '2b-shading',
      strokes: [
        ...shadedRegion(mangaHairShadow, { fill: '#334155', fillOpacity: 0.25, hatchSpacing: 2.8, hatchAngle: 52, hatchOpacity: 0.48 }),
        ...shadedRegion(mangaScarfShadow, { fill: '#475569', fillOpacity: 0.24, hatchSpacing: 2.8, hatchAngle: 25, hatchOpacity: 0.46 }),
      ],
    },
    {
      title: 'Ombre portée du menton sur le cou',
      instruction: 'Hachure de façon serrée et croisée la zone juste sous la mâchoire pour détacher la tête en 3D.',
      tip: 'Ajoute aussi une petite ombre fine sous la frange qui tombe sur le front.',
      phase: 'shading',
      paperTool: 'crosshatch',
      strokes: [
        ...shadedRegion(mangaNeckShadow, {
          fill: '#1e293b',
          fillOpacity: 0.34,
          hatchSpacing: 2.3,
          hatchAngle: 45,
          crossAngle: -45,
          hatchColor: '#1e293b',
          hatchOpacity: 0.58,
        }),
        ...hatchPolygon([{ x: 35, y: 38 }, { x: 60, y: 37 }, { x: 56, y: 42 }, { x: 39, y: 43 }], 2.2, 60, {
          color: '#334155',
          opacity: 0.42,
        }),
      ],
    },
    {
      title: 'Reflets manga dans les yeux et les cheveux',
      instruction: 'Fais briller les yeux avec une double étincelle blanche et trace le ruban de lumière en zigzag sur le haut des cheveux !',
      tip: 'Le ruban blanc dans les cheveux est la signature classique des grands dessinateurs manga.',
      phase: 'highlights',
      paperTool: 'eraser-highlight',
      strokes: [
        { kind: 'circle', cx: 39.2, cy: 46.2, r: 0.9, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'circle', cx: 55.2, cy: 46.1, r: 1.15, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'circle', cx: 57.6, cy: 48.6, r: 0.55, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'polyline', points: [{ x: 39, y: 23 }, { x: 43, y: 19 }, { x: 46, y: 22 }, { x: 51, y: 18 }, { x: 55, y: 22 }, { x: 59, y: 19 }], style: 'highlight', width: 1.4 },
        { kind: 'line', x1: 60, y1: 74.5, x2: 62, y2: 74.2, style: 'highlight', width: 0.9 },
      ],
    },
  ],
};

// =========================================================
// 4. CHEVALIER & BOUCLIER (Personnages — Niveau 3 Artiste, 8 étapes)
// =========================================================
const shieldRightShadow = [
  { x: 50, y: 50 },
  { x: 67, y: 53 },
  { x: 65, y: 69 },
  { x: 50, y: 88 },
];
const helmUnderVisorShadow = [
  ...sampleQuadPoints(39, 34, 50, 41, 61, 34, 8),
  ...sampleQuadPoints(61, 34, 58, 49, 50, 52, 6),
  ...sampleQuadPoints(50, 52, 42, 49, 39, 34, 6),
];

const knightHelmet: DrawLesson = {
  id: 'knight-helmet',
  courseId: 'characters',
  title: 'Chevalier & Bouclier',
  emoji: '🛡️',
  difficulty: 3,
  durationMin: 14,
  skills: ['Symétrie', 'Métal brillant', 'Héraldique'],
  recommendedMode: 'paper',
  lightDirection: 'top-left',
  paperSupplies: PAPER_SUPPLIES_GRAPHITE,
  personalizePrompt: 'Invente ton blason sur le bouclier (dragon, lion, étoile ou éclair) !',
  steps: [
    {
      title: 'Axe de symétrie, heaume et bouclier',
      instruction: 'Trace une grande ligne verticale au centre pour aligner le casque rond en haut et le bouclier en pointe en bas.',
      tip: 'Active la grille 4×4 en Mode Papier pour garder les deux moitiés bien égales.',
      phase: 'shapes',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'line', x1: 50, y1: 8, x2: 50, y2: 92, style: 'construction' },
        { kind: 'ellipse', cx: 50, cy: 33, rx: 14, ry: 16, style: 'construction' },
        { kind: 'polyline', points: [{ x: 32, y: 50 }, { x: 68, y: 50 }, { x: 66, y: 70 }, { x: 50, y: 90 }, { x: 34, y: 70 }], closed: true, style: 'construction' },
      ],
    },
    {
      title: 'Casque à visière et panache',
      instruction: 'Dessine le dôme du casque, la visière pointue avancée en 3D et le grand panache de plumes qui retombe vers la droite.',
      tip: 'Une petite courbe au milieu de la visière montre l’arête centrale du métal.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'cubic', x1: 37, y1: 34, cx1: 36, cy1: 16, cx2: 64, cy2: 16, x2: 63, y2: 34, style: 'outline' },
        { kind: 'polyline', points: [{ x: 38, y: 34 }, { x: 50, y: 39 }, { x: 62, y: 34 }, { x: 58, y: 49 }, { x: 50, y: 52 }, { x: 42, y: 49 }], closed: true, style: 'outline' },
        { kind: 'line', x1: 50, y1: 20, x2: 50, y2: 52, style: 'detail', width: 1.0 },
        // Panache
        { kind: 'cubic', x1: 49, y1: 18, cx1: 54, cy1: 6, cx2: 71, cy2: 7, x2: 78, y2: 21, style: 'outline', color: '#dc2626' },
        { kind: 'cubic', x1: 78, y1: 21, cx1: 74, cy1: 27, cx2: 68, cy2: 31, x2: 63, y2: 31, style: 'outline', color: '#dc2626' },
        { kind: 'cubic', x1: 52, y1: 19, cx1: 59, cy1: 12, cx2: 69, cy2: 14, x2: 73, y2: 23, style: 'detail', color: '#b91c1c' },
      ],
    },
    {
      title: 'Épaulières d’armure articulées',
      instruction: 'Trace les deux plaques d’épaule superposées qui encadrent le bouclier.',
      tip: 'Des courbes emboîtées l’une dans l’autre font tout de suite « armure de chevalier ».',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'cubic', x1: 42, y1: 48, cx1: 26, cy1: 46, cx2: 18, cy2: 54, x2: 18, y2: 66, style: 'outline' },
        { kind: 'quadratic', x1: 20, y1: 56, cx: 26, cy: 52, x2: 34, y2: 55, style: 'outline' },
        { kind: 'quadratic', x1: 19, y1: 62, cx: 26, cy: 58, x2: 33, y2: 61, style: 'outline' },
        { kind: 'cubic', x1: 58, y1: 48, cx1: 74, cy1: 46, cx2: 82, cy2: 54, x2: 82, y2: 66, style: 'outline' },
        { kind: 'quadratic', x1: 80, y1: 56, cx: 74, cy: 52, x2: 66, y2: 55, style: 'outline' },
        { kind: 'quadratic', x1: 81, y1: 62, cx: 74, cy: 58, x2: 67, y2: 61, style: 'outline' },
      ],
    },
    {
      title: 'Bouclier écu et blason central',
      instruction: 'Trace la double bordure solide du bouclier, l’arête verticale et le grand chevron royal au centre.',
      tip: 'Garde les courbes du bas bien symétriques vers la pointe.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'cubic', x1: 31, y1: 50, cx1: 42, cy1: 48, cx2: 58, cy2: 48, x2: 69, y2: 50, style: 'outline', width: 1.5 },
        { kind: 'cubic', x1: 31, y1: 50, cx1: 30, cy1: 71, cx2: 38, cy2: 82, x2: 50, y2: 91, style: 'outline', width: 1.5 },
        { kind: 'cubic', x1: 69, y1: 50, cx1: 70, cy1: 71, cx2: 62, cy2: 82, x2: 50, y2: 91, style: 'outline', width: 1.5 },
        // Bordure interne
        { kind: 'cubic', x1: 34, y1: 53, cx1: 34, cy1: 70, cx2: 40, cy2: 79, x2: 50, y2: 87, style: 'detail' },
        { kind: 'cubic', x1: 66, y1: 53, cx1: 66, cy1: 70, cx2: 60, cy2: 79, x2: 50, y2: 87, style: 'detail' },
        { kind: 'line', x1: 34, y1: 53, x2: 66, y2: 53, style: 'detail' },
        // Blason chevron + étoile/losange
        { kind: 'polyline', points: [{ x: 34, y: 71 }, { x: 50, y: 58 }, { x: 66, y: 71 }, { x: 64, y: 76 }, { x: 50, y: 65 }, { x: 36, y: 76 }], closed: true, style: 'color', color: '#2563eb', fill: '#2563eb', fillOpacity: 0.25 },
        { kind: 'line', x1: 50, y1: 53, x2: 50, y2: 87, style: 'detail', opacity: 0.55 },
      ],
    },
    {
      title: 'Fentes de vision, rivets et crins du panache',
      instruction: 'Ajoute les ouvertures sombres de la visière, les trous de respiration, les rivets autour du bouclier et les brins du panache.',
      tip: 'Les petits ronds espacés régulièrement donnent tout de suite l’aspect métal forgé !',
      phase: 'details',
      paperTool: 'hb-light',
      strokes: [
        // Fentes yeux
        { kind: 'polyline', points: [{ x: 40, y: 34 }, { x: 48, y: 36 }, { x: 48, y: 37.6 }, { x: 40.5, y: 35.8 }], closed: true, style: 'detail', fill: '#0f172a' },
        { kind: 'polyline', points: [{ x: 60, y: 34 }, { x: 52, y: 36 }, { x: 52, y: 37.6 }, { x: 59.5, y: 35.8 }], closed: true, style: 'detail', fill: '#0f172a' },
        // Aération
        { kind: 'circle', cx: 45, cy: 43, r: 0.9, style: 'detail', fill: '#0f172a' },
        { kind: 'circle', cx: 47, cy: 45.5, r: 0.9, style: 'detail', fill: '#0f172a' },
        { kind: 'circle', cx: 55, cy: 43, r: 0.9, style: 'detail', fill: '#0f172a' },
        { kind: 'circle', cx: 53, cy: 45.5, r: 0.9, style: 'detail', fill: '#0f172a' },
        // Rivets bouclier
        { kind: 'circle', cx: 36, cy: 55, r: 0.85, style: 'detail' },
        { kind: 'circle', cx: 43, cy: 55, r: 0.85, style: 'detail' },
        { kind: 'circle', cx: 57, cy: 55, r: 0.85, style: 'detail' },
        { kind: 'circle', cx: 64, cy: 55, r: 0.85, style: 'detail' },
        { kind: 'circle', cx: 36, cy: 64, r: 0.85, style: 'detail' },
        { kind: 'circle', cx: 64, cy: 64, r: 0.85, style: 'detail' },
        { kind: 'circle', cx: 41, cy: 78, r: 0.85, style: 'detail' },
        { kind: 'circle', cx: 59, cy: 78, r: 0.85, style: 'detail' },
        // Brins panache
        { kind: 'quadratic', x1: 60, y1: 11, cx: 70, cy: 13, x2: 75, y2: 20, style: 'detail', color: '#991b1b', width: 0.7 },
        { kind: 'quadratic', x1: 56, y1: 15, cx: 65, cy: 18, x2: 69, y2: 26, style: 'detail', color: '#991b1b', width: 0.7 },
      ],
    },
    {
      title: 'Bandes métalliques courbes sur le casque',
      instruction: 'Dessine des bandes d’ombre parallèles à droite du casque et sous les épaulières pour imiter l’acier.',
      tip: 'Le métal alterne brusquement entre des bandes très foncées et des traits très clairs.',
      phase: 'shading',
      paperTool: '2b-shading',
      strokes: [
        ...contourShadingArcs(50, 32, 12.5, 13, -65, 15, 4, 1.9, { color: '#334155', opacity: 0.52 }),
        ...hatchPolygon([{ x: 64, y: 50 }, { x: 80, y: 56 }, { x: 80, y: 65 }, { x: 66, y: 61 }], 2.4, 52, { opacity: 0.5 }),
        ...hatchPolygon([{ x: 20, y: 60 }, { x: 32, y: 60 }, { x: 31, y: 66 }, { x: 18, y: 66 }], 2.4, 48, { opacity: 0.35 }),
      ],
    },
    {
      title: 'Ombrage croisé de la visière et du bouclier',
      instruction: 'Hachure fortement la moitié droite du bouclier et le bas de la visière pour créer un beau volume 3D.',
      tip: 'Laisse la moitié gauche bien claire pour accentuer l’effet d’arête centrale.',
      phase: 'shading',
      paperTool: 'crosshatch',
      strokes: [
        ...shadedRegion(shieldRightShadow, {
          fill: '#334155',
          fillOpacity: 0.22,
          hatchSpacing: 3.0,
          hatchAngle: 35,
          crossAngle: -35,
          hatchOpacity: 0.45,
        }),
        ...shadedRegion(helmUnderVisorShadow, {
          fill: '#1e293b',
          fillOpacity: 0.2,
          hatchSpacing: 2.8,
          hatchAngle: 55,
          hatchOpacity: 0.45,
        }),
      ],
    },
    {
      title: 'Reflets vifs sur l’acier poli',
      instruction: 'Trace des éclats blancs nets sur le dôme gauche du casque, l’arête centrale du bouclier et les épaulières.',
      tip: 'C’est le contraste entre le blanc pur et les hachures sombres qui transforme le gris en vrai métal !',
      phase: 'highlights',
      paperTool: 'eraser-highlight',
      strokes: [
        { kind: 'arc', cx: 46, cy: 29, rx: 8.5, ry: 9.5, startDeg: 195, endDeg: 255, style: 'highlight', width: 1.8 },
        { kind: 'line', x1: 49.4, y1: 53.5, x2: 49.4, y2: 85, style: 'highlight', width: 1.3 },
        { kind: 'line', x1: 35, y1: 52, x2: 47, y2: 52, style: 'highlight', width: 1.2 },
        { kind: 'quadratic', x1: 22, y1: 52, cx: 29, cy: 49, x2: 36, y2: 50, style: 'highlight', width: 1.3 },
        { kind: 'line', x1: 43, y1: 39, x2: 48, y2: 41.5, style: 'highlight', width: 1.0 },
      ],
    },
  ],
};

// =========================================================
// 5. MONTAGNES & CASCADE (Nature — Niveau 4 Maître, 9 étapes)
// =========================================================
const peak1Shade = [
  { x: 28, y: 18 },
  { x: 46, y: 48 },
  { x: 31, y: 48 },
  { x: 26, y: 31 },
];
const peak2Shade = [
  { x: 58, y: 14 },
  { x: 82, y: 46 },
  { x: 64, y: 48 },
  { x: 59, y: 31 },
];
const peak3Shade = [
  { x: 83, y: 26 },
  { x: 93, y: 48 },
  { x: 85, y: 48 },
];
const cliffLeftShade = [
  { x: 10, y: 50 },
  { x: 43, y: 50 },
  { x: 42, y: 76 },
  { x: 34, y: 79 },
  { x: 24, y: 77 },
  { x: 10, y: 81 },
];
const cliffRightShade = [
  { x: 56, y: 50 },
  { x: 92, y: 48 },
  { x: 92, y: 80 },
  { x: 78, y: 77 },
  { x: 67, y: 79 },
  { x: 58, y: 75 },
];
const boulderRightShade = [
  { x: 68, y: 78 },
  { x: 89, y: 76 },
  { x: 91, y: 90 },
  { x: 63, y: 90 },
];

const alpineWaterfall: DrawLesson = {
  id: 'alpine-waterfall',
  courseId: 'nature',
  title: 'Montagnes & Cascade',
  emoji: '🏔️',
  difficulty: 4,
  durationMin: 16,
  skills: ['3 plans de profondeur', 'Rochers hachurés', 'Eau & écume'],
  recommendedMode: 'paper',
  lightDirection: 'top-left',
  paperSupplies: PAPER_SUPPLIES_GRAPHITE,
  personalizePrompt: 'Ajoute un aigle qui plane dans le ciel ou un petit chalet en bois sur la colline !',
  steps: [
    {
      title: 'Horizon et 3 plans de profondeur',
      instruction: 'Sépare le paysage en 3 étages : les sommets lointains en haut, la falaise et la cascade au milieu, le bassin et les rochers devant.',
      tip: 'Plus un élément est loin, plus son trait doit être léger.',
      phase: 'shapes',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'line', x1: 8, y1: 48, x2: 92, y2: 48, style: 'construction' },
        { kind: 'line', x1: 8, y1: 72, x2: 92, y2: 72, style: 'construction' },
        { kind: 'polyline', points: [{ x: 43, y: 49 }, { x: 42, y: 75 }, { x: 59, y: 75 }, { x: 56, y: 49 }], closed: true, style: 'construction' },
      ],
    },
    {
      title: 'Sommets alpins et lignes de crête',
      instruction: 'Dessine des montagnes anguleuses avec une arête brisée qui descend de chaque sommet pour séparer la face au soleil de la face à l’ombre.',
      tip: 'Fais des lignes brisées irrégulières : la roche n’est jamais lisse !',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'polyline', points: [{ x: 8, y: 44 }, { x: 28, y: 18 }, { x: 46, y: 48 }], style: 'outline' },
        { kind: 'polyline', points: [{ x: 28, y: 18 }, { x: 26, y: 31 }, { x: 31, y: 48 }], style: 'detail' },
        { kind: 'polyline', points: [{ x: 38, y: 42 }, { x: 58, y: 14 }, { x: 82, y: 46 }], style: 'outline' },
        { kind: 'polyline', points: [{ x: 58, y: 14 }, { x: 59, y: 31 }, { x: 64, y: 48 }], style: 'detail' },
        { kind: 'polyline', points: [{ x: 74, y: 38 }, { x: 83, y: 26 }, { x: 93, y: 48 }], style: 'outline' },
        // Neige éternelle
        { kind: 'polyline', points: [{ x: 20, y: 28 }, { x: 24, y: 32 }, { x: 27, y: 29 }, { x: 32, y: 33 }, { x: 36, y: 29 }], style: 'detail', opacity: 0.7 },
        { kind: 'polyline', points: [{ x: 50, y: 25 }, { x: 54, y: 29 }, { x: 58, y: 26 }, { x: 63, y: 30 }, { x: 67, y: 26 }], style: 'detail', opacity: 0.7 },
      ],
    },
    {
      title: 'Falaise et chute d’eau',
      instruction: 'Trace les deux rebords de falaise, la rivière qui s’élance au centre et le nuage d’écume en bas du bassin.',
      tip: 'Des courbes bouffantes au pied de la cascade montrent toute la force de l’eau.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'polyline', points: [{ x: 8, y: 50 }, { x: 24, y: 47 }, { x: 43, y: 50 }, { x: 42, y: 74 }], style: 'outline' },
        { kind: 'polyline', points: [{ x: 92, y: 48 }, { x: 74, y: 46 }, { x: 56, y: 50 }, { x: 58, y: 74 }], style: 'outline' },
        // Cascade
        { kind: 'quadratic', x1: 45, y1: 50, cx: 43, cy: 61, x2: 43, y2: 75, style: 'outline', color: '#0284c7' },
        { kind: 'quadratic', x1: 54, y1: 50, cx: 56, cy: 61, x2: 57, y2: 75, style: 'outline', color: '#0284c7' },
        // Brume & écume
        { kind: 'arc', cx: 45, cy: 76, rx: 5, ry: 3, startDeg: 180, endDeg: 360, style: 'detail', color: '#0284c7' },
        { kind: 'arc', cx: 51, cy: 75, rx: 6, ry: 4, startDeg: 180, endDeg: 360, style: 'detail', color: '#0284c7' },
        { kind: 'arc', cx: 57, cy: 76, rx: 5, ry: 3, startDeg: 180, endDeg: 360, style: 'detail', color: '#0284c7' },
      ],
    },
    {
      title: 'Sapins en perspective (petits loin, grands devant)',
      instruction: 'Plante des petits conifères sur le bord de la falaise et un grand sapin bien détaillé au premier plan à gauche.',
      tip: 'Fais varier leur taille pour créer une vraie sensation de distance.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Petits sapins lointains
        { kind: 'polyline', points: [{ x: 16, y: 49 }, { x: 19, y: 39 }, { x: 22, y: 49 }], style: 'outline', color: '#15803d', width: 1.0 },
        { kind: 'polyline', points: [{ x: 23, y: 48 }, { x: 25.5, y: 41 }, { x: 28, y: 48 }], style: 'outline', color: '#15803d', width: 1.0 },
        { kind: 'polyline', points: [{ x: 74, y: 47 }, { x: 77, y: 38 }, { x: 80, y: 47 }], style: 'outline', color: '#15803d', width: 1.0 },
        // Grand sapin premier plan gauche
        { kind: 'line', x1: 18, y1: 63, x2: 18, y2: 91, style: 'outline', width: 2.0 },
        { kind: 'polyline', points: [{ x: 18, y: 54 }, { x: 12, y: 65 }, { x: 16, y: 64 }, { x: 10, y: 74 }, { x: 15, y: 73 }, { x: 9, y: 84 }, { x: 18, y: 83 }, { x: 27, y: 84 }, { x: 21, y: 73 }, { x: 26, y: 74 }, { x: 20, y: 64 }, { x: 24, y: 65 }], closed: true, style: 'outline', color: '#14532d', fill: '#15803d', fillOpacity: 0.25 },
      ],
    },
    {
      title: 'Rochers du premier plan et rides sur l’eau',
      instruction: 'Dessine des gros galets anguleux à droite et des cercles aplatis sur le bassin calme.',
      tip: 'Les lignes horizontales apaisent immédiatement l’eau autour de la chute.',
      phase: 'details',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'polyline', points: [{ x: 63, y: 90 }, { x: 68, y: 78 }, { x: 80, y: 75 }, { x: 89, y: 76 }, { x: 92, y: 90 }], style: 'outline' },
        { kind: 'polyline', points: [{ x: 68, y: 78 }, { x: 73, y: 83 }, { x: 72, y: 90 }], style: 'detail' },
        { kind: 'polyline', points: [{ x: 28, y: 89 }, { x: 34, y: 82 }, { x: 44, y: 84 }, { x: 46, y: 90 }], style: 'outline' },
        { kind: 'ellipse', cx: 50, cy: 79, rx: 14, ry: 2.5, style: 'detail', color: '#0284c7' },
        { kind: 'line', x1: 30, y1: 80, x2: 40, y2: 80, style: 'detail', color: '#0284c7' },
        { kind: 'line', x1: 42, y1: 86, x2: 60, y2: 86, style: 'detail', color: '#0284c7' },
        { kind: 'line', x1: 46, y1: 90, x2: 58, y2: 90, style: 'detail', color: '#0284c7' },
      ],
    },
    {
      title: 'Faces ombrées des montagnes',
      instruction: 'Hachure en diagonale toutes les pentes situées à droite des crêtes : le soleil éclaire les faces de gauche !',
      tip: 'Fais des traits parallèles dans le sens de la pente de la montagne.',
      phase: 'shading',
      paperTool: '2b-shading',
      strokes: [
        ...shadedRegion(peak1Shade, { fill: '#475569', fillOpacity: 0.25, hatchSpacing: 2.6, hatchAngle: 55, hatchOpacity: 0.55 }),
        ...shadedRegion(peak2Shade, { fill: '#334155', fillOpacity: 0.28, hatchSpacing: 2.5, hatchAngle: 58, hatchOpacity: 0.55 }),
        ...shadedRegion(peak3Shade, { fill: '#475569', fillOpacity: 0.24, hatchSpacing: 2.6, hatchAngle: 55, hatchOpacity: 0.5 }),
      ],
    },
    {
      title: 'Stries de la falaise et filets de la cascade',
      instruction: 'Trace des fissures verticales sur la roche humide et de longs traits fins à l’intérieur de la chute d’eau.',
      tip: 'Plus tu laisses d’espaces blancs dans la cascade, plus l’eau paraît brillante et rapide.',
      phase: 'texture',
      paperTool: '2b-shading',
      strokes: [
        ...shadedRegion(cliffLeftShade, { fill: '#334155', fillOpacity: 0.24, hatchSpacing: 3.4, hatchAngle: 88, hatchOpacity: 0.45 }),
        ...shadedRegion(cliffRightShade, { fill: '#334155', fillOpacity: 0.28, hatchSpacing: 3.2, hatchAngle: 92, hatchOpacity: 0.52 }),
        { kind: 'line', x1: 47, y1: 52, x2: 46, y2: 71, style: 'detail', color: '#0369a1', width: 0.75, opacity: 0.75 },
        { kind: 'line', x1: 50, y1: 51, x2: 50, y2: 70, style: 'detail', color: '#0369a1', width: 0.75, opacity: 0.75 },
        { kind: 'line', x1: 53, y1: 53, x2: 54, y2: 72, style: 'detail', color: '#0369a1', width: 0.75, opacity: 0.75 },
      ],
    },
    {
      title: 'Ombres profondes du premier plan',
      instruction: 'Utilise des hachures croisées bien foncées sur les rochers du bas et sous le sapin pour faire reculer les montagnes !',
      tip: 'Plus le premier plan est contrasté, plus la profondeur est spectaculaire.',
      phase: 'shading',
      paperTool: 'crosshatch',
      strokes: [
        ...shadedRegion(boulderRightShade, {
          fill: '#1e293b',
          fillOpacity: 0.3,
          hatchSpacing: 2.8,
          hatchAngle: 35,
          crossAngle: -45,
          hatchColor: '#1e293b',
          hatchOpacity: 0.58,
        }),
        ...hatchPolygon([{ x: 28, y: 89 }, { x: 38, y: 83 }, { x: 46, y: 90 }], 2.4, 48, { color: '#1e293b', opacity: 0.55 }),
      ],
    },
    {
      title: 'Neige éclatante et éclaboussures blanches',
      instruction: 'Garde ou dégage à la gomme les arêtes neigeuses de gauche et l’écume tourbillonnante au pied de la cascade.',
      tip: 'Un trait blanc pur sur le bord du rocher souligne le rayonnement du soleil !',
      phase: 'highlights',
      paperTool: 'eraser-highlight',
      strokes: [
        { kind: 'line', x1: 27, y1: 19, x2: 14, y2: 36, style: 'highlight', width: 1.5 },
        { kind: 'line', x1: 57, y1: 15, x2: 45, y2: 32, style: 'highlight', width: 1.6 },
        { kind: 'line', x1: 48.5, y1: 51, x2: 48.5, y2: 68, style: 'highlight', width: 1.2 },
        { kind: 'line', x1: 51.8, y1: 55, x2: 52.2, y2: 71, style: 'highlight', width: 1.1 },
        { kind: 'ellipse', cx: 50, cy: 74.5, rx: 7, ry: 2, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'line', x1: 68, y1: 77.5, x2: 79, y2: 74.8, style: 'highlight', width: 1.1 },
      ],
    },
  ],
};

// =========================================================
// 6. PHARE SUR LA FALAISE (Nature — Niveau 3 Artiste, 8 étapes)
// =========================================================
const towerRightShade = [
  { x: 49, y: 27 },
  { x: 56, y: 27 },
  { x: 60, y: 66 },
  { x: 50, y: 66 },
];
const lighthouseCliffShade = [
  { x: 46, y: 66 },
  { x: 92, y: 66 },
  { x: 92, y: 88 },
  { x: 35, y: 88 },
  { x: 42, y: 74 },
];

const stormyLighthouse: DrawLesson = {
  id: 'stormy-lighthouse',
  courseId: 'nature',
  title: 'Phare sur la Falaise',
  emoji: '🗼',
  difficulty: 3,
  durationMin: 13,
  skills: ['Cylindre 3D', 'Faisceau lumineux', 'Vagues écumeuses'],
  recommendedMode: 'paper',
  lightDirection: 'top-left',
  paperSupplies: PAPER_SUPPLIES_INK,
  personalizePrompt: 'Ajoute des nuages d’orage dramatiques ou un petit bateau au loin sur l’horizon !',
  steps: [
    {
      title: 'Horizon, axe du phare et faisceau',
      instruction: 'Trace la ligne d’horizon basse, l’axe vertical bien droit du phare et les deux grands rayons du faisceau lumineux.',
      tip: 'Le phare rétrécit doucement vers le haut : c’est un cône tronqué.',
      phase: 'shapes',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'line', x1: 8, y1: 66, x2: 92, y2: 66, style: 'construction' },
        { kind: 'line', x1: 48, y1: 12, x2: 48, y2: 72, style: 'construction' },
        { kind: 'line', x1: 44, y1: 21, x2: 8, y2: 14, style: 'construction' },
        { kind: 'line', x1: 44, y1: 25, x2: 8, y2: 33, style: 'construction' },
      ],
    },
    {
      title: 'Tour du phare, lanterne et maison du gardien',
      instruction: 'Construis les murs légèrement penchés de la tour, la galerie en balcon, la coupole pointue et la petite maison à droite.',
      tip: 'Vérifie que les deux côtés du phare sont symétriques par rapport à l’axe.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Tour
        { kind: 'polyline', points: [{ x: 37, y: 66 }, { x: 41, y: 27 }, { x: 55, y: 27 }, { x: 59, y: 66 }], closed: true, style: 'outline' },
        // Galerie
        { kind: 'polyline', points: [{ x: 38, y: 27 }, { x: 58, y: 27 }, { x: 58, y: 24 }, { x: 38, y: 24 }], closed: true, style: 'outline' },
        // Lanterne vitrée
        { kind: 'polyline', points: [{ x: 42, y: 24 }, { x: 42, y: 17 }, { x: 54, y: 17 }, { x: 54, y: 24 }], closed: true, style: 'outline' },
        // Coupole
        { kind: 'polyline', points: sampleQuadPoints(41, 17, 48, 9, 55, 17, 10), closed: true, style: 'outline', fill: '#334155', fillOpacity: 0.7 },
        { kind: 'line', x1: 48, y1: 12, x2: 48, y2: 8, style: 'outline' },
        // Maison gardien
        { kind: 'polyline', points: [{ x: 58, y: 66 }, { x: 58, y: 54 }, { x: 76, y: 54 }, { x: 76, y: 66 }], closed: true, style: 'outline' },
        { kind: 'polyline', points: [{ x: 57, y: 54 }, { x: 66, y: 47 }, { x: 78, y: 54 }], closed: true, style: 'outline', color: '#b91c1c' },
      ],
    },
    {
      title: 'Falaise rocheuse et vagues d’écume',
      instruction: 'Dessine le promontoire rocheux sous le phare et les grosses vagues courbées qui viennent se briser à gauche.',
      tip: 'Les vagues ont des crêtes pointues qui s’enroulent vers la roche.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'polyline', points: [{ x: 31, y: 86 }, { x: 36, y: 74 }, { x: 33, y: 69 }, { x: 37, y: 66 }, { x: 78, y: 66 }, { x: 89, y: 71 }, { x: 92, y: 84 }], style: 'outline' },
        { kind: 'cubic', x1: 8, y1: 77, cx1: 18, cy1: 68, cx2: 26, cy2: 71, x2: 33, y2: 75, style: 'outline', color: '#0284c7' },
        { kind: 'cubic', x1: 8, y1: 84, cx1: 22, cy1: 79, cx2: 31, cy2: 81, x2: 44, y2: 87, style: 'outline', color: '#0284c7' },
        { kind: 'quadratic', x1: 42, y1: 87, cx: 65, cy: 84, x2: 92, y2: 88, style: 'outline', color: '#0284c7' },
        // Gerbe d'écume
        { kind: 'polyline', points: [{ x: 29, y: 72 }, { x: 25, y: 63 }, { x: 29, y: 66 }, { x: 30, y: 58 }, { x: 34, y: 65 }], style: 'detail', color: '#0284c7' },
      ],
    },
    {
      title: 'Bandes du phare, rambarde et fenêtres',
      instruction: 'Ajoute les rayures courbées de la tour, le garde-corps du balcon, les petites fenêtres et la porte de la maison.',
      tip: 'Courbe légèrement les rayures vers le bas pour prouver que la tour est ronde !',
      phase: 'details',
      paperTool: '2b-outline',
      strokes: [
        // Rayures courbées
        { kind: 'quadratic', x1: 40, y1: 37, cx: 48, cy: 39, x2: 56, y2: 37, style: 'color', color: '#dc2626', width: 1.4 },
        { kind: 'quadratic', x1: 39, y1: 46, cx: 48, cy: 48.5, x2: 57, y2: 46, style: 'color', color: '#dc2626', width: 1.4 },
        { kind: 'quadratic', x1: 38, y1: 55, cx: 48, cy: 57.5, x2: 58, y2: 55, style: 'color', color: '#dc2626', width: 1.4 },
        // Rambarde
        { kind: 'line', x1: 38, y1: 25.5, x2: 58, y2: 25.5, style: 'detail' },
        { kind: 'line', x1: 41, y1: 24, x2: 41, y2: 27, style: 'detail' },
        { kind: 'line', x1: 45, y1: 24, x2: 45, y2: 27, style: 'detail' },
        { kind: 'line', x1: 51, y1: 24, x2: 51, y2: 27, style: 'detail' },
        { kind: 'line', x1: 55, y1: 24, x2: 55, y2: 27, style: 'detail' },
        // Fenêtres tour & maison
        { kind: 'polyline', points: [{ x: 46.5, y: 40 }, { x: 49.5, y: 40 }, { x: 49.5, y: 44 }, { x: 46.5, y: 44 }], closed: true, style: 'detail', fill: '#fef08a' },
        { kind: 'polyline', points: [{ x: 46, y: 58 }, { x: 50, y: 58 }, { x: 50, y: 66 }, { x: 46, y: 66 }], closed: true, style: 'detail', fill: '#334155' },
        { kind: 'polyline', points: [{ x: 64, y: 58 }, { x: 69, y: 58 }, { x: 69, y: 62 }, { x: 64, y: 62 }], closed: true, style: 'detail', fill: '#fef08a' },
        { kind: 'line', x1: 66.5, y1: 58, x2: 66.5, y2: 62, style: 'detail' },
        { kind: 'polyline', points: [{ x: 71, y: 58 }, { x: 74, y: 58 }, { x: 74, y: 66 }, { x: 71, y: 66 }], closed: true, style: 'detail' },
      ],
    },
    {
      title: 'Vitres de la lanterne, faisceau doré et mouettes',
      instruction: 'Allume la lanterne d’un éclat jaune et trace le grand faisceau lumineux qui balaie la mer du soir.',
      tip: 'Ajoute 3 mouettes en « M » de tailles différentes près du ciel.',
      phase: 'details',
      paperTool: 'color',
      strokes: [
        ...shadedRegion([{ x: 42, y: 17 }, { x: 8, y: 14 }, { x: 8, y: 34 }, { x: 42, y: 24 }], {
          fill: '#fde047',
          fillOpacity: 0.25,
        }),
        { kind: 'line', x1: 46, y1: 17, x2: 46, y2: 24, style: 'detail' },
        { kind: 'line', x1: 50, y1: 17, x2: 50, y2: 24, style: 'detail' },
        { kind: 'circle', cx: 48, cy: 20.5, r: 2.3, style: 'color', color: '#f59e0b', fill: '#fef08a' },
        // Mouettes
        { kind: 'quadratic', x1: 68, y1: 24, cx: 71, cy: 20, x2: 74, y2: 24, style: 'detail' },
        { kind: 'quadratic', x1: 74, y1: 24, cx: 77, cy: 20, x2: 80, y2: 24, style: 'detail' },
        { kind: 'quadratic', x1: 78, y1: 31, cx: 80, cy: 28, x2: 82, y2: 31, style: 'detail' },
        { kind: 'quadratic', x1: 82, y1: 31, cx: 84, cy: 28, x2: 86, y2: 31, style: 'detail' },
      ],
    },
    {
      title: 'Ombrage cylindrique de la tour',
      instruction: 'Ombre tout le côté droit du phare et le mur droit de la maison du gardien pour arrondir la tour.',
      tip: 'Plus tu vas vers le bord droit, plus tes hachures doivent être rapprochées !',
      phase: 'shading',
      paperTool: '2b-shading',
      strokes: [
        ...shadedRegion(towerRightShade, { fill: '#334155', fillOpacity: 0.25, hatchSpacing: 2.6, hatchAngle: 0, hatchOpacity: 0.45 }),
        ...shadedRegion([{ x: 66, y: 54 }, { x: 76, y: 54 }, { x: 76, y: 66 }, { x: 66, y: 66 }], {
          fill: '#334155',
          fillOpacity: 0.2,
          hatchSpacing: 2.6,
          hatchAngle: 55,
          hatchOpacity: 0.45,
        }),
        ...hatchPolygon([{ x: 40, y: 37 }, { x: 56, y: 37 }, { x: 57, y: 46 }, { x: 39, y: 46 }], 3.2, -12, { color: '#991b1b', opacity: 0.28 }),
      ],
    },
    {
      title: 'Failles de la falaise et creux des vagues',
      instruction: 'Hachure de manière croisée la falaise sombre pour faire briller le phare et le faisceau lumineux !',
      tip: 'Les creux sombres entre les rochers donnent tout son relief au bord de mer.',
      phase: 'shading',
      paperTool: 'crosshatch',
      strokes: [
        ...shadedRegion(lighthouseCliffShade, {
          fill: '#1e293b',
          fillOpacity: 0.3,
          hatchSpacing: 3.1,
          hatchAngle: 42,
          crossAngle: -32,
          hatchColor: '#1e293b',
          hatchOpacity: 0.55,
        }),
        ...hatchPolygon([{ x: 8, y: 78 }, { x: 33, y: 76 }, { x: 36, y: 85 }, { x: 8, y: 87 }], 2.8, 12, { color: '#0369a1', opacity: 0.4 }),
      ],
    },
    {
      title: 'Écume blanche et éclat de la lanterne',
      instruction: 'Trace le bord gauche lumineux de la tour et les éclaboussures blanches au sommet des vagues.',
      tip: 'Ce contraste clair/foncé crée une ambiance digne d’une vraie gravure marine.',
      phase: 'highlights',
      paperTool: 'eraser-highlight',
      strokes: [
        { kind: 'line', x1: 42, y1: 28, x2: 38.2, y2: 64.5, style: 'highlight', width: 1.5 },
        { kind: 'circle', cx: 47.4, cy: 19.8, r: 1.2, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'line', x1: 40, y1: 20, x2: 14, y2: 20, style: 'highlight', width: 1.2, opacity: 0.7 },
        { kind: 'polyline', points: [{ x: 26, y: 65 }, { x: 30, y: 60 }, { x: 32, y: 66 }], style: 'highlight', width: 1.3 },
        { kind: 'quadratic', x1: 12, y1: 73, cx: 21, cy: 69, x2: 28, y2: 72, style: 'highlight', width: 1.2 },
      ],
    },
  ],
};

// =========================================================
// 7. GRAND GALION EN MER (Véhicules — Niveau 4 Maître, 9 étapes)
// =========================================================
const sailMainShadow = [
  ...sampleQuadPoints(43, 30, 51, 41, 46, 52, 8),
  ...sampleQuadPoints(46, 52, 56, 50, 62, 50, 6),
  ...sampleQuadPoints(62, 50, 64, 38, 60, 29, 8),
];
const hullLowerShadow = [
  ...sampleQuadPoints(24, 65, 50, 72, 79, 63, 8),
  { x: 75, y: 74 },
  ...sampleQuadPoints(75, 74, 50, 80, 27, 74, 8),
];

const pirateGalleon: DrawLesson = {
  id: 'pirate-galleon',
  courseId: 'vehicles',
  title: 'Grand Galion en Mer',
  emoji: '⛵',
  difficulty: 4,
  durationMin: 16,
  skills: ['Perspective maritime', 'Voiles gonflées', 'Gréement fin'],
  recommendedMode: 'paper',
  lightDirection: 'top-left',
  paperSupplies: PAPER_SUPPLIES_INK,
  personalizePrompt: 'Invente le drapeau en haut du grand mât (pirate, étoile ou armoiries) !',
  steps: [
    {
      title: 'Ligne d’eau, coque et 3 mâts',
      instruction: 'Trace la ligne d’horizon, un grand bateau en banane allongée et 3 mâts légèrement inclinés vers l’arrière.',
      tip: 'Le mât central est toujours le plus grand !',
      phase: 'shapes',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'line', x1: 6, y1: 72, x2: 94, y2: 72, style: 'construction' },
        { kind: 'polyline', points: [{ x: 20, y: 58 }, { x: 80, y: 58 }, { x: 75, y: 74 }, { x: 27, y: 74 }], closed: true, style: 'construction' },
        { kind: 'line', x1: 35, y1: 60, x2: 33, y2: 20, style: 'construction' },
        { kind: 'line', x1: 52, y1: 60, x2: 51, y2: 12, style: 'construction' },
        { kind: 'line', x1: 68, y1: 58, x2: 68, y2: 23, style: 'construction' },
        { kind: 'line', x1: 20, y1: 59, x2: 8, y2: 49, style: 'construction' },
      ],
    },
    {
      title: 'Coque sculptée et château arrière',
      instruction: 'Dessine la coque courbée en bois, le haut château à l’arrière (droite) et le beaupré pointu à l’avant (gauche).',
      tip: 'Épaissis les bastingages pour donner l’air d’un navire lourd et solide.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Château arrière surélevé + pont
        { kind: 'polyline', points: [{ x: 18, y: 56 }, { x: 27, y: 56 }, { x: 30, y: 60 }, { x: 63, y: 60 }, { x: 67, y: 51 }, { x: 83, y: 49 }, { x: 81, y: 58 }], style: 'outline' },
        { kind: 'cubic', x1: 18, y1: 56, cx1: 20, cy1: 64, cx2: 24, cy2: 71, x2: 28, y2: 75, style: 'outline', width: 1.6 },
        { kind: 'cubic', x1: 81, y1: 58, cx1: 80, cy1: 66, cx2: 77, cy2: 71, x2: 74, y2: 75, style: 'outline', width: 1.6 },
        { kind: 'quadratic', x1: 28, y1: 75, cx: 51, cy: 79, x2: 74, y2: 75, style: 'outline', width: 1.6 },
        // Beaupré
        { kind: 'line', x1: 19, y1: 58, x2: 7, y2: 47, style: 'outline', width: 1.8 },
        { kind: 'line', x1: 19, y1: 61, x2: 9, y2: 50, style: 'outline' },
      ],
    },
    {
      title: 'Grandes voiles carrées gonflées par le vent',
      instruction: 'Dessine les voiles bombées vers la gauche sur les 3 mâts, ainsi que la grande voile triangulaire à l’avant.',
      tip: 'Tous les côtés des voiles doivent se bomber dans la même direction : le vent souffle de la droite !',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Foc avant
        { kind: 'quadratic', x1: 10, y1: 50, cx: 21, cy: 36, x2: 33, y2: 24, style: 'outline' },
        { kind: 'quadratic', x1: 10, y1: 50, cx: 21, cy: 52, x2: 28, y2: 55, style: 'outline' },
        { kind: 'quadratic', x1: 28, y1: 55, cx: 26, cy: 40, x2: 33, y2: 24, style: 'outline' },
        // Voiles mât avant
        { kind: 'quadratic', x1: 29, y1: 28, cx: 25, cy: 35, x2: 27, y2: 42, style: 'outline' },
        { kind: 'line', x1: 29, y1: 28, x2: 42, y2: 28, style: 'outline', width: 1.5 },
        { kind: 'quadratic', x1: 42, y1: 28, cx: 38, cy: 35, x2: 40, y2: 42, style: 'outline' },
        { kind: 'quadratic', x1: 27, y1: 42, cx: 33, cy: 40, x2: 40, y2: 42, style: 'outline' },
        // Grandes voiles mât central
        { kind: 'line', x1: 43, y1: 19, x2: 59, y2: 19, style: 'outline', width: 1.6 },
        { kind: 'quadratic', x1: 43, y1: 19, cx: 38, cy: 25, x2: 42, y2: 30, style: 'outline' },
        { kind: 'quadratic', x1: 59, y1: 19, cx: 56, cy: 25, x2: 60, y2: 30, style: 'outline' },
        { kind: 'line', x1: 42, y1: 30, x2: 60, y2: 30, style: 'outline', width: 1.6 },
        { kind: 'quadratic', x1: 43, y1: 30, cx: 38, cy: 41, x2: 44, y2: 53, style: 'outline' },
        { kind: 'quadratic', x1: 60, y1: 30, cx: 57, cy: 41, x2: 62, y2: 51, style: 'outline' },
        { kind: 'quadratic', x1: 44, y1: 53, cx: 53, cy: 49, x2: 62, y2: 51, style: 'outline' },
        // Voile mât arrière
        { kind: 'line', x1: 62, y1: 31, x2: 75, y2: 31, style: 'outline', width: 1.5 },
        { kind: 'quadratic', x1: 62, y1: 31, cx: 58, cy: 40, x2: 63, y2: 47, style: 'outline' },
        { kind: 'quadratic', x1: 75, y1: 31, cx: 73, cy: 39, x2: 77, y2: 46, style: 'outline' },
        { kind: 'quadratic', x1: 63, y1: 47, cx: 70, cy: 45, x2: 77, y2: 46, style: 'outline' },
      ],
    },
    {
      title: 'Mâts, nid-de-pie, drapeaux et cordages',
      instruction: 'Complète les bouts de mâts, le nid-de-pie, les fanions au vent et les fines lignes de haubans.',
      tip: 'Les cordages fins en diagonale donnent tout de suite l’effet « maquette de navire » !',
      phase: 'details',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'line', x1: 34, y1: 28, x2: 33, y2: 18, style: 'outline' },
        { kind: 'line', x1: 51, y1: 19, x2: 51, y2: 10, style: 'outline' },
        { kind: 'line', x1: 68, y1: 31, x2: 68, y2: 21, style: 'outline' },
        // Nid de pie
        { kind: 'polyline', points: [{ x: 48, y: 17 }, { x: 54, y: 17 }, { x: 53, y: 19 }, { x: 49, y: 19 }], closed: true, style: 'detail' },
        // Drapeaux
        { kind: 'quadratic', x1: 51, y1: 10, cx: 43, cy: 12, x2: 37, y2: 10, style: 'color', color: '#dc2626', width: 1.5 },
        { kind: 'quadratic', x1: 51, y1: 13.5, cx: 43, cy: 15, x2: 39, y2: 13.5, style: 'color', color: '#dc2626', width: 1.2 },
        { kind: 'polyline', points: [{ x: 33, y: 18 }, { x: 25, y: 20 }, { x: 33, y: 21 }], style: 'color', color: '#dc2626' },
        // Haubans / cordages fins
        { kind: 'line', x1: 34, y1: 42, x2: 30, y2: 60, style: 'detail', width: 0.55 },
        { kind: 'line', x1: 34, y1: 42, x2: 38, y2: 60, style: 'detail', width: 0.55 },
        { kind: 'line', x1: 51, y1: 50, x2: 47, y2: 60, style: 'detail', width: 0.55 },
        { kind: 'line', x1: 51, y1: 50, x2: 56, y2: 60, style: 'detail', width: 0.55 },
        { kind: 'line', x1: 33, y1: 18, x2: 51, y2: 10, style: 'detail', width: 0.5 },
        { kind: 'line', x1: 51, y1: 10, x2: 68, y2: 21, style: 'detail', width: 0.5 },
      ],
    },
    {
      title: 'Planches de bois, sabords et fenêtres',
      instruction: 'Trace les lignes courbes du bordage, une rangée de hublots carrés (sabords de canons) et les vitres de la cabine arrière.',
      tip: 'Suis bien la courbure de la coque quand tu dessines les planches.',
      phase: 'details',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'quadratic', x1: 21, y1: 64, cx: 50, cy: 70, x2: 80, y2: 62, style: 'detail', width: 0.8 },
        { kind: 'quadratic', x1: 24, y1: 69, cx: 50, cy: 74, x2: 78, y2: 68, style: 'detail', width: 0.8 },
        // Sabords
        { kind: 'polyline', points: [{ x: 32, y: 63 }, { x: 35, y: 63.5 }, { x: 35, y: 66 }, { x: 32, y: 65.5 }], closed: true, style: 'detail', fill: '#0f172a' },
        { kind: 'polyline', points: [{ x: 40, y: 64.5 }, { x: 43, y: 65 }, { x: 43, y: 67.5 }, { x: 40, y: 67 }], closed: true, style: 'detail', fill: '#0f172a' },
        { kind: 'polyline', points: [{ x: 48, y: 65.5 }, { x: 51, y: 65.5 }, { x: 51, y: 68 }, { x: 48, y: 68 }], closed: true, style: 'detail', fill: '#0f172a' },
        { kind: 'polyline', points: [{ x: 56, y: 65 }, { x: 59, y: 64.5 }, { x: 59, y: 67 }, { x: 56, y: 67.5 }], closed: true, style: 'detail', fill: '#0f172a' },
        // Fenêtres château arrière
        { kind: 'polyline', points: [{ x: 69, y: 54 }, { x: 72, y: 53.5 }, { x: 72, y: 57.5 }, { x: 69, y: 58 }], closed: true, style: 'detail', fill: '#fef08a' },
        { kind: 'polyline', points: [{ x: 74, y: 53 }, { x: 77, y: 52.5 }, { x: 77, y: 56.5 }, { x: 74, y: 57 }], closed: true, style: 'detail', fill: '#fef08a' },
        { kind: 'polyline', points: [{ x: 79, y: 52.5 }, { x: 81.5, y: 52 }, { x: 81.5, y: 56 }, { x: 79, y: 56.5 }], closed: true, style: 'detail', fill: '#fef08a' },
      ],
    },
    {
      title: 'Vagues sculptées et sillage d’écume',
      instruction: 'Dessine de belles vagues roulantes au pied de la coque pour poser solidement le navire sur l’océan.',
      tip: 'Cache légèrement le bas de la coque derrière une vague pour renforcer l’immersion.',
      phase: 'texture',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'cubic', x1: 6, y1: 79, cx1: 16, cy1: 72, cx2: 26, cy2: 75, x2: 34, y2: 78, style: 'outline', color: '#0284c7' },
        { kind: 'cubic', x1: 30, y1: 78, cx1: 42, cy1: 73, cx2: 52, cy2: 76, x2: 61, y2: 79, style: 'outline', color: '#0284c7' },
        { kind: 'cubic', x1: 58, y1: 79, cx1: 69, cy1: 72, cx2: 81, cy2: 74, x2: 94, y2: 78, style: 'outline', color: '#0284c7' },
        { kind: 'quadratic', x1: 12, y1: 86, cx: 30, cy: 81, x2: 46, y2: 87, style: 'detail', color: '#0369a1' },
        { kind: 'quadratic', x1: 50, y1: 87, cx: 68, cy: 81, x2: 88, y2: 86, style: 'detail', color: '#0369a1' },
      ],
    },
    {
      title: 'Volume ombré dans les voiles',
      instruction: 'Ombre le côté droit et le creux inférieur de la grande voile ainsi que le bas des petites voiles en traits courbes.',
      tip: 'Les voiles restent très claires sur leur ventre gauche qui attrape le soleil.',
      phase: 'shading',
      paperTool: '2b-shading',
      strokes: [
        ...shadedRegion(sailMainShadow, { fill: '#64748b', fillOpacity: 0.16, hatchSpacing: 2.8, hatchAngle: 76, hatchOpacity: 0.36 }),
        ...hatchPolygon([{ x: 34, y: 28 }, { x: 42, y: 28 }, { x: 40, y: 42 }, { x: 34, y: 41 }], 3.0, 75, { opacity: 0.34 }),
        ...hatchPolygon([{ x: 69, y: 31 }, { x: 75, y: 31 }, { x: 77, y: 46 }, { x: 69, y: 45 }], 3.0, 78, { opacity: 0.34 }),
      ],
    },
    {
      title: 'Coque ombrée et reflet dans l’océan',
      instruction: 'Fonce toute la partie basse de la coque avec des hachures croisées et ajoute quelques traits sombres sous le navire dans les vagues.',
      tip: 'Le bois sombre crée un superbe contraste avec les voiles lumineuses !',
      phase: 'shading',
      paperTool: 'crosshatch',
      strokes: [
        ...shadedRegion(hullLowerShadow, {
          fill: '#334155',
          fillOpacity: 0.32,
          hatchSpacing: 2.7,
          hatchAngle: 35,
          crossAngle: -20,
          hatchColor: '#1e293b',
          hatchOpacity: 0.52,
        }),
        ...hatchPolygon([{ x: 26, y: 78 }, { x: 76, y: 78 }, { x: 72, y: 84 }, { x: 32, y: 84 }], 2.4, 0, { color: '#0369a1', opacity: 0.35 }),
      ],
    },
    {
      title: 'Éclats sur les voiles et écume d’étrave',
      instruction: 'Trace des courbes lumineuses sur le bord gauche des voiles et une fine écume blanche autour de la proue.',
      tip: 'Ajoute des petits points blancs autour des vagues pour l’embrun marin !',
      phase: 'highlights',
      paperTool: 'eraser-highlight',
      strokes: [
        { kind: 'quadratic', x1: 42, y1: 31, cx: 39.5, cy: 40, x2: 43, y2: 50, style: 'highlight', width: 1.5 },
        { kind: 'quadratic', x1: 28, y1: 29, cx: 26, cy: 35, x2: 27.5, y2: 41, style: 'highlight', width: 1.2 },
        { kind: 'quadratic', x1: 20, y1: 58, cx: 24, cy: 61, x2: 34, y2: 61, style: 'highlight', width: 1.1 },
        { kind: 'quadratic', x1: 16, y1: 74, cx: 25, cy: 71, x2: 34, y2: 75, style: 'highlight', width: 1.3 },
        { kind: 'quadratic', x1: 60, y1: 75, cx: 70, cy: 72, x2: 79, y2: 75, style: 'highlight', width: 1.2 },
      ],
    },
  ],
};

// =========================================================
// 8. LOCOMOTIVE À VAPEUR (Véhicules — Niveau 3 Artiste, 8 étapes)
// =========================================================
const boilerUndersideShade = [
  { x: 18, y: 52 },
  { x: 60, y: 52 },
  { x: 60, y: 63 },
  { x: 18, y: 63 },
];
const railsCastShadow = [
  { x: 14, y: 78 },
  { x: 86, y: 78 },
  { x: 92, y: 84 },
  { x: 10, y: 84 },
];

const steampunkLocomotive: DrawLesson = {
  id: 'steampunk-locomotive',
  courseId: 'vehicles',
  title: 'Locomotive à Vapeur',
  emoji: '🚂',
  difficulty: 3,
  durationMin: 14,
  skills: ['Cylindre métallique', 'Roues alignées', 'Fumée dynamique'],
  recommendedMode: 'paper',
  lightDirection: 'top-left',
  paperSupplies: PAPER_SUPPLIES_INK,
  personalizePrompt: 'Ajoute des wagons derrière la locomotive ou un pont en pierre au loin !',
  steps: [
    {
      title: 'Rail, cylindre de chaudière et cabine',
      instruction: 'Trace la ligne horizontale du rail, le grand cylindre horizontal de la chaudière et la boîte haute de la cabine à droite.',
      tip: 'Aligne bien toutes les roues sur la même ligne droite de la voie.',
      phase: 'shapes',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'line', x1: 8, y1: 79, x2: 92, y2: 79, style: 'construction' },
        { kind: 'polyline', points: [{ x: 18, y: 40 }, { x: 60, y: 40 }, { x: 60, y: 63 }, { x: 18, y: 63 }], closed: true, style: 'construction' },
        { kind: 'polyline', points: [{ x: 60, y: 26 }, { x: 86, y: 26 }, { x: 86, y: 68 }, { x: 60, y: 68 }], closed: true, style: 'construction' },
      ],
    },
    {
      title: 'Chaudière, cheminée, chasse-pierre et cabine',
      instruction: 'Dessine le nez avant rond, la grande cheminée évasée, le dôme vapeur, le chasse-pierre triangulaire à l’avant et le toit bombé de la cabine.',
      tip: 'Un petit rebord sous la cabine relie tout le châssis de la machine.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Chaudière
        { kind: 'polyline', points: [{ x: 19, y: 40 }, { x: 60, y: 40 }, { x: 60, y: 63 }, { x: 19, y: 63 }], closed: true, style: 'outline' },
        { kind: 'ellipse', cx: 19, cy: 51.5, rx: 3.5, ry: 11.5, style: 'outline' },
        // Chasse-pierre
        { kind: 'polyline', points: [{ x: 18, y: 63 }, { x: 8, y: 78 }, { x: 22, y: 78 }, { x: 22, y: 63 }], closed: true, style: 'outline', color: '#dc2626' },
        // Cheminée & dôme
        { kind: 'polyline', points: [{ x: 25, y: 40 }, { x: 22, y: 24 }, { x: 35, y: 24 }, { x: 32, y: 40 }], closed: true, style: 'outline' },
        { kind: 'polyline', points: [{ x: 21, y: 24 }, { x: 36, y: 24 }, { x: 35, y: 21 }, { x: 22, y: 21 }], closed: true, style: 'outline' },
        { kind: 'arc', cx: 46, cy: 40, rx: 6, ry: 7, startDeg: 180, endDeg: 360, style: 'outline' },
        // Cabine
        { kind: 'polyline', points: [{ x: 60, y: 28 }, { x: 85, y: 28 }, { x: 85, y: 68 }, { x: 60, y: 68 }], closed: true, style: 'outline' },
        { kind: 'quadratic', x1: 57, y1: 28, cx: 73, cy: 20, x2: 89, y2: 28, style: 'outline', color: '#dc2626' },
        // Châssis
        { kind: 'line', x1: 18, y1: 68, x2: 88, y2: 68, style: 'outline', width: 1.8 },
      ],
    },
    {
      title: 'Roues motrices, bielle et phare avant',
      instruction: 'Dessine les deux petites roues avant, les deux grandes roues motrices reliées par la barre de bielle, et le gros phare rond à gauche.',
      tip: 'La barre horizontale (bielle) qui relie le centre des grandes roues est super reconnaissable !',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Petites roues avant
        { kind: 'circle', cx: 28, cy: 73, r: 5.5, style: 'outline', width: 1.6 },
        { kind: 'circle', cx: 28, cy: 73, r: 2.2, style: 'detail' },
        { kind: 'circle', cx: 41, cy: 73, r: 5.5, style: 'outline', width: 1.6 },
        { kind: 'circle', cx: 41, cy: 73, r: 2.2, style: 'detail' },
        // Grandes roues motrices
        { kind: 'circle', cx: 56, cy: 69, r: 9.5, style: 'outline', width: 1.8 },
        { kind: 'circle', cx: 56, cy: 69, r: 6.5, style: 'detail' },
        { kind: 'circle', cx: 56, cy: 69, r: 2.2, style: 'detail', fill: '#334155' },
        { kind: 'circle', cx: 76, cy: 69, r: 9.5, style: 'outline', width: 1.8 },
        { kind: 'circle', cx: 76, cy: 69, r: 6.5, style: 'detail' },
        { kind: 'circle', cx: 76, cy: 69, r: 2.2, style: 'detail', fill: '#334155' },
        // Bielle
        { kind: 'polyline', points: [{ x: 54, y: 71 }, { x: 78, y: 71 }, { x: 78, y: 73.5 }, { x: 54, y: 73.5 }], closed: true, style: 'outline', fill: '#94a3b8', fillOpacity: 0.7 },
        // Phare avant
        { kind: 'polyline', points: [{ x: 14, y: 40 }, { x: 18, y: 40 }, { x: 18, y: 46 }, { x: 14, y: 46 }], closed: true, style: 'outline', fill: '#fef08a' },
      ],
    },
    {
      title: 'Rayons, rivets, fenêtre et rails',
      instruction: 'Ajoute les rayons des roues, les sangles verticales sur la chaudière, la fenêtre de la cabine et les traverses en bois sur les rails.',
      tip: 'Les petits détails répétés donnent une allure mécanique incroyablement réaliste.',
      phase: 'details',
      paperTool: '2b-outline',
      strokes: [
        // Sangles chaudière
        { kind: 'line', x1: 31, y1: 40, x2: 31, y2: 63, style: 'detail', width: 1.1 },
        { kind: 'line', x1: 46, y1: 40, x2: 46, y2: 63, style: 'detail', width: 1.1 },
        // Fenêtre cabine
        { kind: 'polyline', points: [{ x: 66, y: 34 }, { x: 79, y: 34 }, { x: 79, y: 48 }, { x: 66, y: 48 }], closed: true, style: 'outline', fill: '#bae6fd', fillOpacity: 0.5 },
        { kind: 'line', x1: 72.5, y1: 34, x2: 72.5, y2: 48, style: 'detail' },
        // Rayons roues
        { kind: 'line', x1: 56, y1: 62.5, x2: 56, y2: 75.5, style: 'detail', width: 0.8 },
        { kind: 'line', x1: 49.5, y1: 69, x2: 62.5, y2: 69, style: 'detail', width: 0.8 },
        { kind: 'line', x1: 76, y1: 62.5, x2: 76, y2: 75.5, style: 'detail', width: 0.8 },
        { kind: 'line', x1: 69.5, y1: 69, x2: 82.5, y2: 69, style: 'detail', width: 0.8 },
        // Grilles chasse-pierre
        { kind: 'line', x1: 12, y1: 72, x2: 22, y2: 72, style: 'detail' },
        { kind: 'line', x1: 15, y1: 68, x2: 22, y2: 68, style: 'detail' },
        // Voie ferrée et traverses
        { kind: 'line', x1: 6, y1: 79, x2: 94, y2: 79, style: 'outline', width: 1.8 },
        { kind: 'line', x1: 14, y1: 79, x2: 12, y2: 83, style: 'detail', width: 1.4 },
        { kind: 'line', x1: 28, y1: 79, x2: 26, y2: 83, style: 'detail', width: 1.4 },
        { kind: 'line', x1: 42, y1: 79, x2: 40, y2: 83, style: 'detail', width: 1.4 },
        { kind: 'line', x1: 56, y1: 79, x2: 54, y2: 83, style: 'detail', width: 1.4 },
        { kind: 'line', x1: 70, y1: 79, x2: 68, y2: 83, style: 'detail', width: 1.4 },
        { kind: 'line', x1: 84, y1: 79, x2: 82, y2: 83, style: 'detail', width: 1.4 },
      ],
    },
    {
      title: 'Grand panache de vapeur bouillonnant',
      instruction: 'Dessine de gros nuages bouffants qui s’échappent de la cheminée et s’étirent vers la droite comme si la locomotive fonçait !',
      tip: 'Fais des arcs de cercle de plus en plus grands en t’éloignant de la cheminée.',
      phase: 'texture',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'arc', cx: 31, cy: 17, rx: 5, ry: 4.5, startDeg: 130, endDeg: 320, style: 'outline', color: '#64748b' },
        { kind: 'arc', cx: 40, cy: 14, rx: 7, ry: 5.5, startDeg: 170, endDeg: 350, style: 'outline', color: '#64748b' },
        { kind: 'arc', cx: 53, cy: 12, rx: 9, ry: 6, startDeg: 180, endDeg: 365, style: 'outline', color: '#64748b' },
        { kind: 'arc', cx: 69, cy: 12, rx: 10, ry: 6.5, startDeg: 200, endDeg: 380, style: 'outline', color: '#64748b' },
        { kind: 'arc', cx: 42, cy: 19, rx: 6, ry: 3.5, startDeg: 10, endDeg: 165, style: 'detail', color: '#94a3b8' },
        { kind: 'arc', cx: 59, cy: 17, rx: 8, ry: 4, startDeg: 15, endDeg: 165, style: 'detail', color: '#94a3b8' },
      ],
    },
    {
      title: 'Ombre cylindrique de la chaudière',
      instruction: 'Ombre la moitié inférieure du cylindre de la chaudière, la droite de la cheminée et le bas de la fumée.',
      tip: 'Laisse une bande bien blanche tout en haut du cylindre pour montrer son éclat métallique.',
      phase: 'shading',
      paperTool: '2b-shading',
      strokes: [
        ...shadedRegion(boilerUndersideShade, { fill: '#334155', fillOpacity: 0.3, hatchSpacing: 2.3, hatchAngle: 0, hatchOpacity: 0.45 }),
        ...hatchPolygon([{ x: 29, y: 24 }, { x: 35, y: 24 }, { x: 32, y: 40 }, { x: 28, y: 40 }], 2.2, 85, { opacity: 0.48 }),
        ...hatchEllipse(56, 15, 16, 3.5, 2.4, -12, { color: '#64748b', opacity: 0.25 }),
      ],
    },
    {
      title: 'Ombre portée dense sur les rails',
      instruction: 'Hachure de manière croisée toute la zone sous la locomotive et le châssis sombre entre les roues.',
      tip: 'Une ombre bien posée au sol donne immédiatement du poids à cette énorme machine !',
      phase: 'shading',
      paperTool: 'crosshatch',
      strokes: [
        ...shadedRegion(railsCastShadow, {
          fill: '#1e293b',
          fillOpacity: 0.32,
          hatchSpacing: 2.5,
          hatchAngle: 32,
          crossAngle: -32,
          hatchColor: '#1e293b',
          hatchOpacity: 0.56,
        }),
        ...hatchPolygon([{ x: 60, y: 50 }, { x: 85, y: 50 }, { x: 85, y: 68 }, { x: 60, y: 68 }], 3.0, 50, { opacity: 0.32 }),
      ],
    },
    {
      title: 'Reflet chromé sur la chaudière et éclat du phare',
      instruction: 'Trace une longue ligne blanche éclatante sur le haut du cylindre et des reflets diagonaux sur la vitre de la cabine.',
      tip: 'Ajoute aussi deux petits rayons devant le phare avant !',
      phase: 'highlights',
      paperTool: 'eraser-highlight',
      strokes: [
        { kind: 'line', x1: 21, y1: 44, x2: 58, y2: 44, style: 'highlight', width: 1.8 },
        { kind: 'line', x1: 68, y1: 45, x2: 75, y2: 36, style: 'highlight', width: 1.2 },
        { kind: 'arc', cx: 45, cy: 38, rx: 4, ry: 4.5, startDeg: 200, endDeg: 260, style: 'highlight', width: 1.2 },
        { kind: 'line', x1: 13, y1: 42, x2: 6, y2: 39, style: 'color', color: '#facc15', width: 1.2 },
        { kind: 'line', x1: 13, y1: 44.5, x2: 6, y2: 47, style: 'color', color: '#facc15', width: 1.2 },
      ],
    },
  ],
};

// =========================================================
// 9. CRISTAUX & GÉODE 3D (Ombres & 3D — Niveau 4 Maître, 8 étapes)
// =========================================================
const crystalLeftLightFace = [{ x: 35, y: 18 }, { x: 46, y: 31 }, { x: 48, y: 74 }, { x: 34, y: 72 }, { x: 33, y: 31 }];
const crystalCenterMidFace = [{ x: 46, y: 31 }, { x: 56, y: 27 }, { x: 58, y: 74 }, { x: 48, y: 74 }];
const crystalCenterDarkFace = [{ x: 56, y: 27 }, { x: 63, y: 34 }, { x: 62, y: 74 }, { x: 58, y: 74 }];
const crystalRightDarkFace = [{ x: 74, y: 38 }, { x: 80, y: 47 }, { x: 76, y: 75 }, { x: 69, y: 74 }];
const crystalCastShadow = [{ x: 50, y: 75 }, { x: 76, y: 75 }, { x: 93, y: 84 }, { x: 66, y: 89 }];

const facetedCrystal: DrawLesson = {
  id: 'faceted-crystal',
  courseId: 'shading',
  title: 'Cristaux & Géode 3D',
  emoji: '💎',
  difficulty: 4,
  durationMin: 14,
  skills: ['Facettes 3D', '5 valeurs de gris', 'Reflets tranchants'],
  recommendedMode: 'paper',
  lightDirection: 'top-left',
  paperSupplies: PAPER_SUPPLIES_GRAPHITE,
  personalizePrompt: 'Ajoute des éclats magiques ou une légère teinte améthyste/turquoise sur les facettes !',
  steps: [
    {
      title: 'Direction de la lumière et axes des prismes',
      instruction: 'Trace le repère de lumière en haut à gauche et les 3 axes inclinés qui forment le bouquet de cristaux.',
      tip: 'Chaque cristal est un crayon taillé : un prisme plat avec une pointe en pyramide !',
      phase: 'shapes',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'circle', cx: 14, cy: 14, r: 3.5, style: 'color', color: '#f59e0b' },
        { kind: 'line', x1: 18, y1: 17, x2: 28, y2: 25, style: 'construction' },
        { kind: 'line', x1: 48, y1: 14, x2: 48, y2: 76, style: 'construction' },
        { kind: 'line', x1: 22, y1: 38, x2: 33, y2: 74, style: 'construction' },
        { kind: 'line', x1: 76, y1: 36, x2: 67, y2: 75, style: 'construction' },
      ],
    },
    {
      title: 'Prisme principal et pointes secondaires',
      instruction: 'Trace à la règle (ou à main levée tendue) le grand cristal central et les deux cristaux penchés sur les côtés.',
      tip: 'Garde les arêtes bien droites et vives : c’est ce qui rend la pierre précieuse !',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Grand cristal central
        { kind: 'polyline', points: [{ x: 33, y: 31 }, { x: 47, y: 12 }, { x: 63, y: 34 }, { x: 62, y: 74 }, { x: 34, y: 72 }], closed: true, style: 'outline', width: 1.5 },
        // Cristal gauche
        { kind: 'polyline', points: [{ x: 17, y: 50 }, { x: 20, y: 33 }, { x: 33, y: 42 }, { x: 35, y: 73 }, { x: 23, y: 75 }], closed: true, style: 'outline' },
        // Cristal droit
        { kind: 'polyline', points: [{ x: 63, y: 48 }, { x: 75, y: 35 }, { x: 80, y: 47 }, { x: 76, y: 75 }, { x: 62, y: 74 }], closed: true, style: 'outline' },
      ],
    },
    {
      title: 'Arêtes internes et socle rocheux',
      instruction: 'Sépare chaque cristal en 3 facettes bien distinctes et dessine le socle de roche brute sous les cristaux.',
      tip: 'Une facette face au soleil, une face de côté moyenne, et une face sombre à droite !',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Facettes grand cristal
        { kind: 'polyline', points: [{ x: 33, y: 31 }, { x: 46, y: 31 }, { x: 56, y: 27 }, { x: 63, y: 34 }], style: 'outline' },
        { kind: 'line', x1: 47, y1: 12, x2: 46, y2: 31, style: 'outline' },
        { kind: 'line', x1: 47, y1: 12, x2: 56, y2: 27, style: 'outline' },
        { kind: 'line', x1: 46, y1: 31, x2: 48, y2: 74, style: 'outline' },
        { kind: 'line', x1: 56, y1: 27, x2: 58, y2: 74, style: 'outline' },
        // Facettes secondaires
        { kind: 'line', x1: 20, y1: 33, x2: 25, y2: 46, style: 'detail' },
        { kind: 'line', x1: 25, y1: 46, x2: 30, y2: 74, style: 'detail' },
        { kind: 'line', x1: 75, y1: 35, x2: 71, y2: 50, style: 'detail' },
        { kind: 'line', x1: 71, y1: 50, x2: 68, y2: 74, style: 'detail' },
        // Socle minéral
        { kind: 'polyline', points: [{ x: 14, y: 79 }, { x: 23, y: 72 }, { x: 40, y: 74 }, { x: 58, y: 73 }, { x: 76, y: 73 }, { x: 85, y: 79 }, { x: 72, y: 86 }, { x: 42, y: 88 }, { x: 21, y: 84 }], closed: true, style: 'outline' },
      ],
    },
    {
      title: 'Lignes de réfraction internes et éclats minéraux',
      instruction: 'Ajoute de fins éclats de cristal tout en bas et quelques traits géométriques discrets qui évoquent la transparence.',
      tip: 'Les fissures internes d’un cristal sont toujours anguleuses, jamais rondes.',
      phase: 'details',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'polyline', points: [{ x: 38, y: 40 }, { x: 43, y: 47 }, { x: 40, y: 58 }], style: 'detail', width: 0.65, opacity: 0.6 },
        { kind: 'line', x1: 50, y1: 38, x2: 55, y2: 44, style: 'detail', width: 0.65, opacity: 0.6 },
        { kind: 'line', x1: 52, y1: 56, x2: 56, y2: 63, style: 'detail', width: 0.65, opacity: 0.55 },
        // Petits éclats devant
        { kind: 'polyline', points: [{ x: 35, y: 78 }, { x: 41, y: 66 }, { x: 46, y: 78 }], closed: true, style: 'outline', width: 1.0 },
        { kind: 'polyline', points: [{ x: 55, y: 78 }, { x: 61, y: 68 }, { x: 67, y: 79 }], closed: true, style: 'outline', width: 1.0 },
      ],
    },
    {
      title: 'Valeurs claires et moyennes (contrastes de facettes)',
      instruction: 'Garde la facette gauche très claire, ombre légèrement le centre et passe un gris moyen franc sur le cristal de gauche.',
      tip: 'Deux facettes qui se touchent ne doivent JAMAIS avoir le même gris !',
      phase: 'shading',
      paperTool: '2b-shading',
      strokes: [
        ...shadedRegion(crystalLeftLightFace, { fill: '#e2e8f0', fillOpacity: 0.35 }),
        ...shadedRegion(crystalCenterMidFace, { fill: '#64748b', fillOpacity: 0.25, hatchSpacing: 2.8, hatchAngle: 60, hatchOpacity: 0.45 }),
        ...hatchPolygon([{ x: 25, y: 46 }, { x: 33, y: 42 }, { x: 35, y: 73 }, { x: 30, y: 74 }], 2.6, 75, { opacity: 0.45 }),
      ],
    },
    {
      title: 'Facettes sombres en hachures croisées',
      instruction: 'Fonce vigoureusement les faces orientées à droite pour sculpter un volume de bijou ultra-réaliste.',
      tip: 'Change d’angle entre les deux couches de hachures pour obtenir un gris velouté et profond.',
      phase: 'shading',
      paperTool: 'crosshatch',
      strokes: [
        ...shadedRegion(crystalCenterDarkFace, {
          fill: '#1e293b',
          fillOpacity: 0.38,
          hatchSpacing: 2.1,
          hatchAngle: 52,
          crossAngle: -42,
          hatchColor: '#0f172a',
          hatchOpacity: 0.58,
        }),
        ...shadedRegion(crystalRightDarkFace, {
          fill: '#1e293b',
          fillOpacity: 0.35,
          hatchSpacing: 2.3,
          hatchAngle: 48,
          crossAngle: -38,
          hatchColor: '#0f172a',
          hatchOpacity: 0.55,
        }),
      ],
    },
    {
      title: 'Ombre portée et roche brute',
      instruction: 'Ombre la face droite de la géode et trace la grande ombre portée projetée sur la table vers la droite.',
      tip: 'L’ombre est la plus foncée juste contre la base des cristaux.',
      phase: 'shading',
      paperTool: 'crosshatch',
      strokes: [
        ...shadedRegion([{ x: 42, y: 80 }, { x: 76, y: 75 }, { x: 85, y: 79 }, { x: 72, y: 86 }, { x: 42, y: 88 }], {
          fill: '#334155',
          fillOpacity: 0.28,
          hatchSpacing: 2.8,
          hatchAngle: 20,
          crossAngle: -40,
          hatchOpacity: 0.52,
        }),
        ...shadedRegion(crystalCastShadow, {
          fill: '#0f172a',
          fillOpacity: 0.22,
          hatchSpacing: 2.4,
          hatchAngle: 0,
          hatchOpacity: 0.5,
        }),
      ],
    },
    {
      title: 'Reflets diamant sur les arêtes',
      instruction: 'Marque des filets blancs tranchants le long des arêtes éclairées et une petite étoile étincelante sur la pointe principale.',
      tip: 'Un petit « + » blanc sur le sommet donne immédiatement l’éclat d’un vrai diamant !',
      phase: 'highlights',
      paperTool: 'eraser-highlight',
      strokes: [
        { kind: 'line', x1: 46.5, y1: 14, x2: 34.5, y2: 30, style: 'highlight', width: 1.8 },
        { kind: 'line', x1: 46, y1: 31, x2: 46, y2: 71, style: 'highlight', width: 1.6 },
        { kind: 'line', x1: 20, y1: 34, x2: 24.5, y2: 46, style: 'highlight', width: 1.2 },
        // Étoile étincelante
        { kind: 'line', x1: 46.5, y1: 7.5, x2: 46.5, y2: 16.5, style: 'highlight', width: 1.4 },
        { kind: 'line', x1: 42, y1: 12, x2: 51, y2: 12, style: 'highlight', width: 1.4 },
        { kind: 'line', x1: 36, y1: 37, x2: 42, y2: 34, style: 'highlight', width: 1.0 },
      ],
    },
  ],
};

// =========================================================
// 10. DRAGON GARDIEN (Atelier Maître — Niveau 4, 10 étapes)
// =========================================================
const dragonLeftWingShadow = [
  ...sampleQuadPoints(45, 42, 31, 29, 14, 24, 8),
  ...sampleQuadPoints(14, 24, 23, 39, 19, 55, 8),
  ...sampleQuadPoints(19, 55, 31, 49, 43, 53, 8),
];
const dragonRightWingShadow = [
  ...sampleQuadPoints(57, 42, 71, 26, 86, 20, 8),
  ...sampleQuadPoints(86, 20, 77, 36, 83, 50, 8),
  ...sampleQuadPoints(83, 50, 70, 46, 59, 52, 8),
];
const dragonBodyShadow = [
  ...sampleQuadPoints(56, 39, 64, 53, 58, 70, 8),
  ...sampleQuadPoints(58, 70, 48, 71, 44, 62, 6),
  ...sampleQuadPoints(44, 62, 52, 54, 52, 42, 6),
];

const majesticDragon: DrawLesson = {
  id: 'majestic-dragon',
  courseId: 'masterclass',
  title: 'Dragon Gardien',
  emoji: '🐉',
  difficulty: 4,
  durationMin: 18,
  skills: ['Ligne d’action en S', 'Ailes membraneuses', 'Écailles & relief'],
  recommendedMode: 'paper',
  lightDirection: 'top-left',
  paperSupplies: PAPER_SUPPLIES_INK,
  personalizePrompt: 'Ajoute des flammes, des éclairs ou un trésor sous les griffes de ton dragon !',
  steps: [
    {
      title: 'Ligne d’action en S et envergure des ailes',
      instruction: 'Trace une grande courbe souple en « S » de la tête jusqu’à la queue, deux ovales (tête et torse) et les diagonales des ailes.',
      tip: 'Cette ligne d’action donne immédiatement de la majesté à une créature fantastique !',
      phase: 'shapes',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'cubic', x1: 35, y1: 19, cx1: 48, cy1: 28, cx2: 45, cy2: 52, x2: 55, y2: 72, style: 'construction' },
        { kind: 'cubic', x1: 55, y1: 72, cx1: 66, cy1: 86, cx2: 45, cy2: 91, x2: 26, y2: 83, style: 'construction' },
        { kind: 'ellipse', cx: 36, cy: 21, rx: 8, ry: 5, rotation: -12, style: 'construction' },
        { kind: 'ellipse', cx: 51, cy: 52, rx: 10, ry: 12, rotation: -8, style: 'construction' },
        { kind: 'line', x1: 45, y1: 42, x2: 12, y2: 22, style: 'construction' },
        { kind: 'line', x1: 57, y1: 42, x2: 88, y2: 18, style: 'construction' },
      ],
    },
    {
      title: 'Tête cornue, museau et crocs',
      instruction: 'Sculpte la mâchoire fière, le museau effilé, les deux grandes cornes recourbées vers l’arrière et les crocs pointus.',
      tip: 'Laisse la gueule légèrement entrouverte pour donner un air redoutable.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'cubic', x1: 26, y1: 22, cx1: 31, cy1: 16, cx2: 40, cy2: 16, x2: 46, y2: 20, style: 'outline' },
        { kind: 'polyline', points: [{ x: 26, y: 22 }, { x: 30, y: 25 }, { x: 38, y: 25 }, { x: 42, y: 28 }], style: 'outline' },
        { kind: 'polyline', points: [{ x: 29, y: 27 }, { x: 36, y: 29 }, { x: 43, y: 27 }], style: 'outline' },
        // Crocs
        { kind: 'polyline', points: [{ x: 30, y: 25 }, { x: 31, y: 27 }, { x: 32, y: 25 }], style: 'detail' },
        { kind: 'polyline', points: [{ x: 34, y: 25 }, { x: 35, y: 27 }, { x: 36, y: 25 }], style: 'detail' },
        // Cornes
        { kind: 'cubic', x1: 41, y1: 17, cx1: 46, cy1: 11, cx2: 53, cy2: 9, x2: 58, y2: 11, style: 'outline' },
        { kind: 'cubic', x1: 44, y1: 19, cx1: 50, cy1: 14, cx2: 55, cy2: 14, x2: 60, y2: 17, style: 'outline' },
      ],
    },
    {
      title: 'Cou sinueux, torse et longue queue à pointe',
      instruction: 'Relie la tête au torse musclé puis continue d’un trait fluide vers la queue qui s’enroule à gauche avec un dard triangulaire.',
      tip: 'Affine doucement la queue à mesure qu’elle s’éloigne du corps.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'cubic', x1: 43, y1: 27, cx1: 46, cy1: 37, cx2: 39, cy2: 47, x2: 43, y2: 62, style: 'outline' },
        { kind: 'cubic', x1: 46, y1: 20, cx1: 55, cy1: 31, cx2: 54, cy2: 38, x2: 58, y2: 44, style: 'outline' },
        { kind: 'cubic', x1: 58, y1: 44, cx1: 63, cy1: 55, cx2: 62, cy2: 67, x2: 55, y2: 75, style: 'outline' },
        // Queue enroulée
        { kind: 'cubic', x1: 43, y1: 62, cx1: 46, cy1: 78, x2: 36, y2: 81, cx2: 52, cy2: 73, style: 'outline' },
        { kind: 'cubic', x1: 55, y1: 75, cx1: 60, cy1: 89, cx2: 38, cy2: 92, x2: 26, y2: 84, style: 'outline' },
        { kind: 'cubic', x1: 36, y1: 81, cx1: 31, cy1: 83, cx2: 29, cy2: 81, x2: 27, y2: 82, style: 'outline' },
        // Dard au bout de la queue
        { kind: 'polyline', points: [{ x: 27, y: 83 }, { x: 18, y: 78 }, { x: 21, y: 85 }, { x: 17, y: 89 }, { x: 26, y: 85 }], closed: true, style: 'outline', fill: '#334155', fillOpacity: 0.65 },
      ],
    },
    {
      title: 'Grandes ailes déployées (structure osseuse)',
      instruction: 'Trace les deux bras puissants des ailes vers le haut et à l’extérieur, puis les bords festonnés des membranes.',
      tip: 'Les arcs vers l’intérieur entre les doigts de l’aile rappellent une chauve-souris géante.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Aile gauche
        { kind: 'cubic', x1: 45, y1: 42, cx1: 33, cy1: 31, cx2: 23, cy2: 25, x2: 11, y2: 22, style: 'outline', width: 1.6 },
        { kind: 'quadratic', x1: 11, y1: 22, cx: 19, cy: 36, x2: 12, y2: 47, style: 'outline' },
        { kind: 'quadratic', x1: 12, y1: 47, cx: 20, cy: 48, x2: 21, y2: 56, style: 'outline' },
        { kind: 'quadratic', x1: 21, y1: 56, cx: 30, cy: 50, x2: 33, y2: 58, style: 'outline' },
        { kind: 'quadratic', x1: 33, y1: 58, cx: 39, cy: 52, x2: 43, y2: 54, style: 'outline' },
        // Aile droite
        { kind: 'cubic', x1: 57, y1: 42, cx1: 68, cy1: 27, cx2: 78, cy2: 20, x2: 89, y2: 18, style: 'outline', width: 1.6 },
        { kind: 'quadratic', x1: 89, y1: 18, cx: 81, cy: 33, x2: 88, y2: 45, style: 'outline' },
        { kind: 'quadratic', x1: 88, y1: 45, cx: 80, cy: 46, x2: 79, y2: 54, style: 'outline' },
        { kind: 'quadratic', x1: 79, y1: 54, cx: 70, cy: 47, x2: 67, y2: 55, style: 'outline' },
        { kind: 'quadratic', x1: 67, y1: 55, cx: 61, cy: 50, x2: 59, y2: 53, style: 'outline' },
        // Griffes aile
        { kind: 'polyline', points: [{ x: 24, y: 27 }, { x: 22, y: 22 }, { x: 27, y: 28 }], style: 'detail' },
        { kind: 'polyline', points: [{ x: 76, y: 23 }, { x: 77, y: 17 }, { x: 73, y: 24 }], style: 'detail' },
      ],
    },
    {
      title: 'Plaques ventrales, crête dorsale et patte griffue',
      instruction: 'Ajoute les épines le long du dos, les anneaux segmentés sous le ventre et une patte avant solidement posée.',
      tip: 'Les plaques du ventre donnent un look d’armure naturelle indestructible !',
      phase: 'details',
      paperTool: '2b-outline',
      strokes: [
        // Crête dorsale
        { kind: 'polyline', points: [{ x: 47, y: 23 }, { x: 52, y: 22 }, { x: 50, y: 27 }, { x: 55, y: 28 }, { x: 52, y: 33 }, { x: 57, y: 36 }, { x: 55, y: 40 }], style: 'detail', width: 1.1 },
        // Plaques ventrales
        { kind: 'quadratic', x1: 42, y1: 37, cx: 47, cy: 38, x2: 50, y2: 36, style: 'detail' },
        { kind: 'quadratic', x1: 41, y1: 44, cx: 46, cy: 45, x2: 50, y2: 43, style: 'detail' },
        { kind: 'quadratic', x1: 41, y1: 52, cx: 47, cy: 53, x2: 52, y2: 51, style: 'detail' },
        { kind: 'quadratic', x1: 43, y1: 60, cx: 49, cy: 61, x2: 54, y2: 58, style: 'detail' },
        { kind: 'quadratic', x1: 45, y1: 68, cx: 52, cy: 69, x2: 56, y2: 65, style: 'detail' },
        // Patte avant droite griffue
        { kind: 'polyline', points: [{ x: 58, y: 58 }, { x: 67, y: 63 }, { x: 70, y: 74 }, { x: 64, y: 74 }, { x: 61, y: 66 }], closed: true, style: 'outline' },
        { kind: 'line', x1: 70, y1: 74, x2: 75, y2: 76, style: 'outline', width: 1.3 },
        { kind: 'line', x1: 68, y1: 74, x2: 72, y2: 78, style: 'outline', width: 1.3 },
        { kind: 'line', x1: 65, y1: 74, x2: 67, y2: 78, style: 'outline', width: 1.3 },
      ],
    },
    {
      title: 'Regard féroce, naseaux et volutes de fumée',
      instruction: 'Dessine l’œil fendu en amande, la narine fumante et deux petites volutes qui s’échappent des naseaux.',
      tip: 'Une pupille verticale en fente rend le regard instantanément reptilien !',
      phase: 'details',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'polyline', points: [{ x: 34, y: 20 }, { x: 39, y: 19 }, { x: 37, y: 22 }], closed: true, style: 'detail', fill: '#f59e0b' },
        { kind: 'line', x1: 36.8, y1: 19.3, x2: 36.8, y2: 21.8, style: 'detail', width: 0.9 },
        { kind: 'circle', cx: 29, cy: 21, r: 0.9, style: 'detail', fill: '#0f172a' },
        { kind: 'quadratic', x1: 27, y1: 20, cx: 21, cy: 17, x2: 19, y2: 12, style: 'detail', color: '#64748b', width: 0.85 },
        { kind: 'quadratic', x1: 25, y1: 24, cx: 18, cy: 26, x2: 14, y2: 31, style: 'detail', color: '#64748b', width: 0.85 },
      ],
    },
    {
      title: 'Écailles du cou et nervures des ailes',
      instruction: 'Relie le coude de chaque aile aux pointes des membranes par des lignes tendues, puis ajoute quelques écailles courbes sur le corps.',
      tip: 'Ces os fins tendus comme un parapluie font immédiatement « aile de dragon ».',
      phase: 'texture',
      paperTool: 'hb-light',
      strokes: [
        // Nervures aile gauche
        { kind: 'line', x1: 24, y1: 27, x2: 12, y2: 47, style: 'detail', width: 1.0 },
        { kind: 'line', x1: 24, y1: 27, x2: 21, y2: 56, style: 'detail', width: 1.0 },
        { kind: 'line', x1: 24, y1: 27, x2: 33, y2: 58, style: 'detail', width: 1.0 },
        // Nervures aile droite
        { kind: 'line', x1: 76, y1: 23, x2: 88, y2: 45, style: 'detail', width: 1.0 },
        { kind: 'line', x1: 76, y1: 23, x2: 79, y2: 54, style: 'detail', width: 1.0 },
        { kind: 'line', x1: 76, y1: 23, x2: 67, y2: 55, style: 'detail', width: 1.0 },
        // Écailles
        { kind: 'arc', cx: 51, cy: 36, rx: 1.8, ry: 1.3, startDeg: 0, endDeg: 180, style: 'detail', width: 0.7 },
        { kind: 'arc', cx: 54, cy: 42, rx: 1.8, ry: 1.3, startDeg: 0, endDeg: 180, style: 'detail', width: 0.7 },
        { kind: 'arc', cx: 57, cy: 49, rx: 1.8, ry: 1.3, startDeg: 0, endDeg: 180, style: 'detail', width: 0.7 },
        { kind: 'arc', cx: 58, cy: 56, rx: 1.8, ry: 1.3, startDeg: 0, endDeg: 180, style: 'detail', width: 0.7 },
      ],
    },
    {
      title: 'Ombrage doux des membranes d’ailes',
      instruction: 'Pose des hachures fines dans les plis membraneux des deux ailes en suivant leur forme en éventail.',
      tip: 'Les membranes étant fines, elles sont plus transparentes que le corps du dragon.',
      phase: 'shading',
      paperTool: '2b-shading',
      strokes: [
        ...shadedRegion(dragonLeftWingShadow, { fill: '#475569', fillOpacity: 0.2, hatchSpacing: 3.1, hatchAngle: -55, hatchOpacity: 0.4 }),
        ...shadedRegion(dragonRightWingShadow, { fill: '#475569', fillOpacity: 0.22, hatchSpacing: 3.0, hatchAngle: 58, hatchOpacity: 0.42 }),
      ],
    },
    {
      title: 'Ombres profondes du ventre et de la queue',
      instruction: 'Fonce sous le cou, le long du flanc droit et sous la courbe de la queue avec des hachures croisées bien marquées.',
      tip: 'Cela détache puissamment le corps du dragon devant les ailes !',
      phase: 'shading',
      paperTool: 'crosshatch',
      strokes: [
        ...shadedRegion(dragonBodyShadow, {
          fill: '#1e293b',
          fillOpacity: 0.3,
          hatchSpacing: 2.5,
          hatchAngle: 42,
          crossAngle: -42,
          hatchColor: '#0f172a',
          hatchOpacity: 0.52,
        }),
        ...hatchPolygon([{ x: 35, y: 83 }, { x: 54, y: 80 }, { x: 52, y: 89 }, { x: 28, y: 89 }], 2.7, 25, { color: '#1e293b', opacity: 0.45 }),
      ],
    },
    {
      title: 'Éclats sur les cornes, l’œil et les crêtes d’ailes',
      instruction: 'Fais briller la lumière en haut à gauche sur l’arête des ailes, les cornes et l’œil doré.',
      tip: 'Tu viens d’achever un dessin de niveau Maître — signe-le fièrement !',
      phase: 'highlights',
      paperTool: 'eraser-highlight',
      strokes: [
        { kind: 'circle', cx: 36.2, cy: 20, r: 0.75, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'quadratic', x1: 14, y1: 23, cx: 28, cy: 29, x2: 43, y2: 41, style: 'highlight', width: 1.5 },
        { kind: 'quadratic', x1: 58, y1: 40, cx: 70, cy: 26, x2: 86, y2: 19, style: 'highlight', width: 1.3 },
        { kind: 'quadratic', x1: 42, y1: 16, cx: 48, cy: 11, x2: 55, y2: 11, style: 'highlight', width: 1.1 },
        { kind: 'quadratic', x1: 30, y1: 18, cx: 36, cy: 16, x2: 42, y2: 18, style: 'highlight', width: 1.1 },
      ],
    },
  ],
};

// =========================================================
// 11. CHÂTEAU FORT PERCHÉ (Atelier Maître — Niveau 4, 9 étapes)
// =========================================================
const towerLeftShade = [{ x: 30, y: 39 }, { x: 35, y: 39 }, { x: 35, y: 69 }, { x: 30, y: 69 }];
const keepRightShade = [{ x: 52, y: 27 }, { x: 60, y: 27 }, { x: 60, y: 66 }, { x: 52, y: 66 }];
const towerRightWallShade = [{ x: 69, y: 40 }, { x: 74, y: 40 }, { x: 74, y: 69 }, { x: 69, y: 69 }];
const castleCliffShade = [
  { x: 10, y: 74 },
  { x: 40, y: 70 },
  { x: 65, y: 70 },
  { x: 92, y: 74 },
  { x: 92, y: 90 },
  { x: 10, y: 90 },
];

const medievalCastle: DrawLesson = {
  id: 'medieval-castle',
  courseId: 'masterclass',
  title: 'Château Fort Perché',
  emoji: '🏰',
  difficulty: 4,
  durationMin: 16,
  skills: ['Architecture 3D', 'Remparts & créneaux', 'Maçonnerie'],
  recommendedMode: 'paper',
  lightDirection: 'top-left',
  paperSupplies: PAPER_SUPPLIES_INK,
  personalizePrompt: 'Ajoute des nuages, des oiseaux ou un dragon qui survole le donjon !',
  steps: [
    {
      title: 'Colline, donjon central et tours latérales',
      instruction: 'Trace le dos de la colline, le grand rectangle central du donjon et deux tours cylindriques qui l’encadrent.',
      tip: 'Les tours dépassent largement du sol : c’est un château perché sur une falaise !',
      phase: 'shapes',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'quadratic', x1: 8, y1: 76, cx: 50, cy: 62, x2: 92, y2: 76, style: 'construction' },
        { kind: 'polyline', points: [{ x: 40, y: 26 }, { x: 60, y: 26 }, { x: 60, y: 66 }, { x: 40, y: 66 }], closed: true, style: 'construction' },
        { kind: 'polyline', points: [{ x: 24, y: 38 }, { x: 35, y: 38 }, { x: 35, y: 69 }, { x: 24, y: 69 }], closed: true, style: 'construction' },
        { kind: 'polyline', points: [{ x: 64, y: 39 }, { x: 75, y: 39 }, { x: 75, y: 69 }, { x: 64, y: 69 }], closed: true, style: 'construction' },
      ],
    },
    {
      title: 'Toits coniques, créneaux et courtines',
      instruction: 'Coiffe chaque tour d’un toit pointu en cône, ajoute les créneaux sur les remparts et relie le château par les murs d’enceinte.',
      tip: 'Les petits carrés des créneaux sont réguliers : compte-les au fur et à mesure !',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Donjon + toit
        { kind: 'polyline', points: [{ x: 40, y: 27 }, { x: 60, y: 27 }, { x: 60, y: 66 }, { x: 40, y: 66 }], closed: true, style: 'outline' },
        { kind: 'polyline', points: [{ x: 37, y: 27 }, { x: 50, y: 10 }, { x: 63, y: 27 }], closed: true, style: 'outline', color: '#475569' },
        // Tour gauche
        { kind: 'polyline', points: [{ x: 24, y: 39 }, { x: 35, y: 39 }, { x: 35, y: 69 }, { x: 24, y: 69 }], closed: true, style: 'outline' },
        { kind: 'polyline', points: [{ x: 21, y: 39 }, { x: 29.5, y: 23 }, { x: 38, y: 39 }], closed: true, style: 'outline', color: '#475569' },
        // Tour droite
        { kind: 'polyline', points: [{ x: 64, y: 40 }, { x: 75, y: 40 }, { x: 75, y: 69 }, { x: 64, y: 69 }], closed: true, style: 'outline' },
        { kind: 'polyline', points: [{ x: 61, y: 40 }, { x: 69.5, y: 24 }, { x: 78, y: 40 }], closed: true, style: 'outline', color: '#475569' },
        // Remparts extérieurs crénelés
        { kind: 'polyline', points: [{ x: 14, y: 71 }, { x: 14, y: 55 }, { x: 17, y: 55 }, { x: 17, y: 58 }, { x: 20, y: 58 }, { x: 20, y: 55 }, { x: 24, y: 55 }], style: 'outline' },
        { kind: 'polyline', points: [{ x: 75, y: 55 }, { x: 79, y: 55 }, { x: 79, y: 58 }, { x: 82, y: 58 }, { x: 82, y: 55 }, { x: 86, y: 55 }, { x: 86, y: 71 }], style: 'outline' },
        // Créneaux mur central
        { kind: 'polyline', points: [{ x: 35, y: 50 }, { x: 38, y: 50 }, { x: 38, y: 53 }, { x: 42, y: 53 }], style: 'outline' },
        { kind: 'polyline', points: [{ x: 58, y: 53 }, { x: 61, y: 53 }, { x: 61, y: 50 }, { x: 64, y: 50 }], style: 'outline' },
      ],
    },
    {
      title: 'Portail fortifié, pont en pierre et rochers',
      instruction: 'Dessine la grande arche d’entrée sombre, le chemin en pont arqué qui monte vers le château et les falaises tout autour.',
      tip: 'Un pont qui zigzague vers la porte rend le paysage encore plus vivant.',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Portail
        { kind: 'polyline', points: [{ x: 44, y: 69 }, { x: 44, y: 57 }, { x: 56, y: 57 }, { x: 56, y: 69 }], style: 'outline' },
        { kind: 'arc', cx: 50, cy: 61, rx: 4.5, ry: 5, startDeg: 180, endDeg: 360, style: 'outline', width: 1.5 },
        { kind: 'line', x1: 45.5, y1: 61, x2: 45.5, y2: 69, style: 'outline' },
        { kind: 'line', x1: 54.5, y1: 61, x2: 54.5, y2: 69, style: 'outline' },
        // Pont arqué + falaise
        { kind: 'quadratic', x1: 30, y1: 90, cx: 48, cy: 76, x2: 50, y2: 69, style: 'outline' },
        { kind: 'quadratic', x1: 48, y1: 90, cx: 58, cy: 78, x2: 55, y2: 69, style: 'outline' },
        { kind: 'polyline', points: [{ x: 8, y: 78 }, { x: 18, y: 70 }, { x: 32, y: 69 }, { x: 40, y: 72 }], style: 'outline' },
        { kind: 'polyline', points: [{ x: 60, y: 72 }, { x: 74, y: 69 }, { x: 88, y: 72 }, { x: 94, y: 80 }], style: 'outline' },
      ],
    },
    {
      title: 'Bannières flottantes, herse et fenêtres gothiques',
      instruction: 'Ajoute les étendards au vent sur les 3 flèches, la grille de la herse dans le portail et des petites meurtrières étroites.',
      tip: 'Les petits drapeaux donnent immédiatement vie au château dans le vent !',
      phase: 'details',
      paperTool: '2b-outline',
      strokes: [
        // Drapeaux
        { kind: 'line', x1: 50, y1: 10, x2: 50, y2: 6, style: 'outline' },
        { kind: 'polyline', points: [{ x: 50, y: 6 }, { x: 60, y: 8 }, { x: 50, y: 10 }], closed: true, style: 'color', color: '#dc2626', fill: '#dc2626', fillOpacity: 0.7 },
        { kind: 'line', x1: 29.5, y1: 23, x2: 29.5, y2: 19, style: 'outline' },
        { kind: 'polyline', points: [{ x: 29.5, y: 19 }, { x: 36, y: 20.5 }, { x: 29.5, y: 22 }], closed: true, style: 'color', color: '#2563eb', fill: '#2563eb', fillOpacity: 0.65 },
        { kind: 'line', x1: 69.5, y1: 24, x2: 69.5, y2: 20, style: 'outline' },
        { kind: 'polyline', points: [{ x: 69.5, y: 20 }, { x: 76, y: 21.5 }, { x: 69.5, y: 23 }], closed: true, style: 'color', color: '#2563eb', fill: '#2563eb', fillOpacity: 0.65 },
        // Herse
        { kind: 'line', x1: 48, y1: 57.5, x2: 48, y2: 68, style: 'detail', width: 0.8 },
        { kind: 'line', x1: 50, y1: 56.5, x2: 50, y2: 68, style: 'detail', width: 0.8 },
        { kind: 'line', x1: 52, y1: 57.5, x2: 52, y2: 68, style: 'detail', width: 0.8 },
        { kind: 'line', x1: 45.5, y1: 62, x2: 54.5, y2: 62, style: 'detail', width: 0.8 },
        { kind: 'line', x1: 45.5, y1: 65, x2: 54.5, y2: 65, style: 'detail', width: 0.8 },
        // Fenêtres & meurtrières
        { kind: 'polyline', points: [{ x: 47.5, y: 36 }, { x: 52.5, y: 36 }, { x: 52.5, y: 44 }, { x: 47.5, y: 44 }], closed: true, style: 'detail', fill: '#1e293b' },
        { kind: 'line', x1: 28.5, y1: 46, x2: 28.5, y2: 52, style: 'detail', width: 1.4 },
        { kind: 'line', x1: 69.5, y1: 47, x2: 69.5, y2: 53, style: 'detail', width: 1.4 },
      ],
    },
    {
      title: 'Texture de pierres et tuiles des toits',
      instruction: 'Parsème quelques groupes de briques en quinconce sur les murs et de fines lignes courbes sur les toits pointus.',
      tip: 'Ne dessine jamais toutes les briques : 4 ou 5 petites pierres suggèrent toute la muraille !',
      phase: 'texture',
      paperTool: 'hb-light',
      strokes: [
        // Pierres dispersées
        { kind: 'line', x1: 41, y1: 31, x2: 45, y2: 31, style: 'detail', width: 0.65 },
        { kind: 'line', x1: 43, y1: 33, x2: 46, y2: 33, style: 'detail', width: 0.65 },
        { kind: 'line', x1: 54, y1: 48, x2: 59, y2: 48, style: 'detail', width: 0.65 },
        { kind: 'line', x1: 25, y1: 60, x2: 29, y2: 60, style: 'detail', width: 0.65 },
        { kind: 'line', x1: 66, y1: 62, x2: 71, y2: 62, style: 'detail', width: 0.65 },
        // Rangées tuiles toits
        { kind: 'quadratic', x1: 44, y1: 18, cx: 50, cy: 20, x2: 56, y2: 18, style: 'detail', width: 0.65 },
        { kind: 'quadratic', x1: 41, y1: 23, cx: 50, cy: 25, x2: 59, y2: 23, style: 'detail', width: 0.65 },
        { kind: 'quadratic', x1: 25, y1: 32, cx: 29.5, cy: 33.5, x2: 34, y2: 32, style: 'detail', width: 0.6 },
        { kind: 'quadratic', x1: 65, y1: 33, cx: 69.5, cy: 34.5, x2: 74, y2: 33, style: 'detail', width: 0.6 },
      ],
    },
    {
      title: 'Arrière-plan montagneux léger',
      instruction: 'Esquisse très légèrement deux collines lointaines et des nuages doux derrière la silhouette du château.',
      tip: 'Garde l’arrière-plan très pâle pour que la forteresse reste la star du dessin.',
      phase: 'details',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'quadratic', x1: 6, y1: 55, cx: 14, cy: 43, x2: 24, y2: 53, style: 'detail', color: '#94a3b8', opacity: 0.55 },
        { kind: 'quadratic', x1: 76, y1: 52, cx: 85, cy: 42, x2: 94, y2: 55, style: 'detail', color: '#94a3b8', opacity: 0.55 },
        { kind: 'arc', cx: 18, cy: 22, rx: 9, ry: 4.5, startDeg: 180, endDeg: 360, style: 'detail', color: '#94a3b8', opacity: 0.6 },
        { kind: 'arc', cx: 83, cy: 18, rx: 8, ry: 4, startDeg: 180, endDeg: 360, style: 'detail', color: '#94a3b8', opacity: 0.6 },
      ],
    },
    {
      title: 'Ombrage cylindrique de chaque tour',
      instruction: 'Ombre le côté droit de la tour gauche, du grand donjon, de la tour droite et la moitié droite des toits coniques.',
      tip: 'Respecter la même direction de soleil sur toutes les tours unifie tout ton dessin !',
      phase: 'shading',
      paperTool: '2b-shading',
      strokes: [
        ...shadedRegion(towerLeftShade, { fill: '#334155', fillOpacity: 0.25, hatchSpacing: 2.3, hatchAngle: 90, hatchOpacity: 0.45 }),
        ...shadedRegion(keepRightShade, { fill: '#334155', fillOpacity: 0.25, hatchSpacing: 2.4, hatchAngle: 90, hatchOpacity: 0.45 }),
        ...shadedRegion(towerRightWallShade, { fill: '#334155', fillOpacity: 0.26, hatchSpacing: 2.3, hatchAngle: 90, hatchOpacity: 0.45 }),
        ...hatchPolygon([{ x: 50, y: 10 }, { x: 63, y: 27 }, { x: 52, y: 27 }], 2.2, 58, { opacity: 0.48 }),
        ...hatchPolygon([{ x: 29.5, y: 23 }, { x: 38, y: 39 }, { x: 31, y: 39 }], 2.2, 60, { opacity: 0.48 }),
        ...hatchPolygon([{ x: 69.5, y: 24 }, { x: 78, y: 40 }, { x: 71, y: 40 }], 2.2, 60, { opacity: 0.48 }),
      ],
    },
    {
      title: 'Falaise sombre et profondeur de la herse',
      instruction: 'Pose des hachures croisées bien sombres sur la colline rocheuse tout autour du pont pour faire rayonner les murailles.',
      tip: 'Laisse le chemin du pont bien clair pour guider le regard jusqu’à l’entrée !',
      phase: 'shading',
      paperTool: 'crosshatch',
      strokes: [
        ...shadedRegion(castleCliffShade, {
          fill: '#1e293b',
          fillOpacity: 0.24,
          hatchSpacing: 3.4,
          hatchAngle: 35,
          crossAngle: -40,
          hatchOpacity: 0.48,
        }),
        ...hatchPolygon([{ x: 45.5, y: 58 }, { x: 54.5, y: 58 }, { x: 54.5, y: 69 }, { x: 45.5, y: 69 }], 2.0, 45, { color: '#0f172a', opacity: 0.65 }),
      ],
    },
    {
      title: 'Arêtes ensoleillées des tours et du pont',
      instruction: 'Gomme délicatement le bord gauche des tours, le versant gauche des toits et la bordure du pont pour un éclat final saisissant.',
      tip: 'Bravo : tu as construit une forteresse digne d’un livre illustré !',
      phase: 'highlights',
      paperTool: 'eraser-highlight',
      strokes: [
        { kind: 'line', x1: 41, y1: 28, x2: 41, y2: 64, style: 'highlight', width: 1.5 },
        { kind: 'line', x1: 25, y1: 40, x2: 25, y2: 67, style: 'highlight', width: 1.3 },
        { kind: 'line', x1: 65, y1: 41, x2: 65, y2: 67, style: 'highlight', width: 1.3 },
        { kind: 'line', x1: 49, y1: 11.5, x2: 39, y2: 26, style: 'highlight', width: 1.4 },
        { kind: 'quadratic', x1: 31, y1: 89, cx: 47, cy: 76, x2: 49, y2: 70, style: 'highlight', width: 1.4 },
      ],
    },
  ],
};

// =========================================================
// 12. ŒIL RÉALISTE AU CRAYON (Atelier Maître — Niveau 4, 8 étapes)
// =========================================================
const irisTopCastShadow = [
  ...sampleQuadPoints(36, 48, 50, 39, 64, 48, 10),
  ...sampleQuadPoints(64, 48, 50, 45, 36, 48, 10),
];
const scleraLeftShadow = [
  ...sampleQuadPoints(20, 50, 28, 41, 37, 41, 6),
  { x: 37, y: 58 },
  ...sampleQuadPoints(37, 58, 28, 57, 20, 50, 6),
];
const scleraRightShadow = [
  ...sampleQuadPoints(63, 41, 72, 42, 80, 48, 6),
  ...sampleQuadPoints(80, 48, 72, 57, 63, 58, 6),
];

const realisticEye: DrawLesson = {
  id: 'realistic-eye',
  courseId: 'masterclass',
  title: 'Œil Réaliste au Crayon',
  emoji: '👁️',
  difficulty: 4,
  durationMin: 15,
  skills: ['Anatomie réaliste', 'Iris rayonnant', 'Cils naturels'],
  recommendedMode: 'paper',
  lightDirection: 'top-left',
  paperSupplies: PAPER_SUPPLIES_GRAPHITE,
  personalizePrompt: 'Essaie de refaire le même œil en coloriant l’iris en vert émeraude ou bleu glacier !',
  steps: [
    {
      title: 'Sphère du globe oculaire et axe horizontal',
      instruction: 'Trace au crayon HB un grand cercle qui représente l’œil entier sous la peau, traversé par une ligne légèrement montante vers la droite.',
      tip: 'N’appuie surtout pas fort : on gardera seulement la forme d’amande à l’intérieur.',
      phase: 'shapes',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'circle', cx: 50, cy: 50, r: 22, style: 'construction' },
        { kind: 'line', x1: 14, y1: 50, x2: 86, y2: 48, style: 'construction' },
        { kind: 'line', x1: 50, y1: 24, x2: 50, y2: 76, style: 'construction' },
      ],
    },
    {
      title: 'Paupières en amande et canal lacrymal',
      instruction: 'Dessine la courbe du haut (plus haute vers la gauche), celle du bas plus douce, le petit coin rose à gauche et le rebord épais de la paupière inférieure.',
      tip: 'Le petit bord blanc sous la courbe inférieure (ligne d’eau) donne tout de suite l’effet 3D !',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        // Paupière supérieure
        { kind: 'cubic', x1: 17, y1: 51, cx1: 30, cy1: 32, cx2: 64, cy2: 31, x2: 82, y2: 47, style: 'outline', width: 2.0 },
        // Paupière inférieure
        { kind: 'cubic', x1: 24, y1: 53, cx1: 40, cy1: 66, cx2: 68, cy2: 64, x2: 82, y2: 47, style: 'outline', width: 1.4 },
        // Canal lacrymal
        { kind: 'cubic', x1: 17, y1: 51, cx1: 20, cy1: 55, cx2: 24, cy2: 54, x2: 24, y2: 53, style: 'outline' },
        // Épaisseur paupière inférieure (ligne d'eau)
        { kind: 'cubic', x1: 24, y1: 56, cx1: 42, cy1: 69, cx2: 68, cy2: 67, x2: 81, y2: 50, style: 'detail', width: 0.9, opacity: 0.85 },
      ],
    },
    {
      title: 'Pli de la paupière et sourcil arqué',
      instruction: 'Trace la courbe souple du pli de la paupière juste au-dessus de l’œil et esquisse la forme générale du sourcil bien arqué.',
      tip: 'La bosse du sourcil se place au-dessus du bord droit de l’iris.',
      phase: 'structure',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'cubic', x1: 20, y1: 44, cx1: 35, cy1: 24, cx2: 67, cy2: 24, x2: 82, y2: 41, style: 'detail', width: 1.1 },
        { kind: 'cubic', x1: 14, y1: 28, cx1: 36, cy1: 17, cx2: 58, cy2: 14, x2: 86, y2: 24, style: 'construction' },
        { kind: 'cubic', x1: 14, y1: 34, cx1: 38, cy1: 24, cx2: 58, cy2: 21, x2: 84, y2: 27, style: 'construction' },
      ],
    },
    {
      title: 'Grand iris partiellement caché et pupille',
      instruction: 'Dessine un grand cercle pour l’iris (son haut est caché sous la paupière supérieure !) puis la pupille bien ronde et noire au centre.',
      tip: 'Attention : si on voit tout le rond de l’iris, l’œil a l’air surpris. Cache un petit morceau en haut !',
      phase: 'structure',
      paperTool: '2b-outline',
      strokes: [
        { kind: 'arc', cx: 50, cy: 50, rx: 14.5, ry: 14.5, startDeg: -10, endDeg: 192, style: 'outline', width: 2.0 },
        { kind: 'circle', cx: 50, cy: 50, r: 5.5, style: 'outline', fill: '#020617' },
        // Reflet fenêtre réservé
        { kind: 'polyline', points: [{ x: 40, y: 42 }, { x: 47, y: 41 }, { x: 46, y: 47 }, { x: 39.5, y: 47.5 }], closed: true, style: 'detail', color: '#94a3b8', fill: '#ffffff' },
      ],
    },
    {
      title: 'Fibres rayonnantes de l’iris',
      instruction: 'Trace de fines lignes qui partent du bord de la pupille vers l’extérieur comme les rayons d’un soleil !',
      tip: 'Varie légèrement la longueur des traits pour un aspect organique fascinant.',
      phase: 'texture',
      paperTool: 'hb-light',
      strokes: [
        { kind: 'line', x1: 50, y1: 44, x2: 50, y2: 39, style: 'detail', width: 0.7 },
        { kind: 'line', x1: 53, y1: 45, x2: 57, y2: 40, style: 'detail', width: 0.7 },
        { kind: 'line', x1: 55, y1: 47, x2: 61, y2: 43, style: 'detail', width: 0.7 },
        { kind: 'line', x1: 56, y1: 50, x2: 63, y2: 50, style: 'detail', width: 0.7 },
        { kind: 'line', x1: 55, y1: 53, x2: 61, y2: 56, style: 'detail', width: 0.7 },
        { kind: 'line', x1: 53, y1: 55, x2: 58, y2: 61, style: 'detail', width: 0.7 },
        { kind: 'line', x1: 50, y1: 56, x2: 50, y2: 63, style: 'detail', width: 0.7 },
        { kind: 'line', x1: 47, y1: 55, x2: 42, y2: 61, style: 'detail', width: 0.7 },
        { kind: 'line', x1: 45, y1: 53, x2: 39, y2: 57, style: 'detail', width: 0.7 },
        { kind: 'line', x1: 44, y1: 50, x2: 37, y2: 50, style: 'detail', width: 0.7 },
        { kind: 'line', x1: 42, y1: 54, x2: 39, y2: 59, style: 'detail', width: 0.7 },
        { kind: 'line', x1: 58, y1: 54, x2: 60, y2: 59, style: 'detail', width: 0.7 },
      ],
    },
    {
      title: 'Cils naturels courbés et poils du sourcil',
      instruction: 'Dessine des cils souples qui s’orientent vers la gauche à gauche, vers le haut au milieu, puis vers la droite !',
      tip: 'Ne fais pas des pics raides : courbe chaque cil et regroupe-les parfois par 2.',
      phase: 'details',
      paperTool: '2b-outline',
      strokes: [
        // Cils supérieurs (courbés, regroupés naturellement sans couper le pli)
        { kind: 'quadratic', x1: 25, y1: 43, cx: 22, cy: 39, x2: 19.5, y2: 38, style: 'outline', width: 0.9 },
        { kind: 'quadratic', x1: 30, y1: 39.5, cx: 27.5, cy: 35, x2: 25.5, y2: 33.5, style: 'outline', width: 1.0 },
        { kind: 'quadratic', x1: 32, y1: 38.8, cx: 29.8, cy: 34.5, x2: 27.8, y2: 33, style: 'outline', width: 0.85 },
        { kind: 'quadratic', x1: 37.5, y1: 36.8, cx: 36, cy: 32, x2: 34, y2: 30.2, style: 'outline', width: 1.05 },
        { kind: 'quadratic', x1: 43.5, y1: 35.8, cx: 43, cy: 31, x2: 42, y2: 29, style: 'outline', width: 1.1 },
        { kind: 'quadratic', x1: 45, y1: 35.6, cx: 45.2, cy: 31.2, x2: 44.5, y2: 29.5, style: 'outline', width: 0.85 },
        { kind: 'quadratic', x1: 50.5, y1: 35.4, cx: 52, cy: 30.5, x2: 53.5, y2: 28.5, style: 'outline', width: 1.15 },
        { kind: 'quadratic', x1: 56.5, y1: 36, cx: 59.5, cy: 31, x2: 62, y2: 28.8, style: 'outline', width: 1.2 },
        { kind: 'quadratic', x1: 58.2, y1: 36.4, cx: 61.5, cy: 31.5, x2: 64.2, y2: 29.6, style: 'outline', width: 0.9 },
        { kind: 'quadratic', x1: 63.5, y1: 37.6, cx: 68, cy: 33, x2: 72, y2: 30.6, style: 'outline', width: 1.25 },
        { kind: 'quadratic', x1: 69.5, y1: 39.8, cx: 74.5, cy: 36, x2: 78.5, y2: 34, style: 'outline', width: 1.2 },
        { kind: 'quadratic', x1: 74.5, y1: 42.2, cx: 79, cy: 39.5, x2: 82.5, y2: 38, style: 'outline', width: 1.0 },
        // Cils inférieurs (plus courts et fins)
        { kind: 'quadratic', x1: 35, y1: 60, cx: 34, cy: 64, x2: 32, y2: 67, style: 'detail', width: 0.85 },
        { kind: 'quadratic', x1: 44, y1: 63, cx: 44, cy: 67, x2: 43, y2: 70, style: 'detail', width: 0.85 },
        { kind: 'quadratic', x1: 54, y1: 63, cx: 56, cy: 67, x2: 58, y2: 70, style: 'detail', width: 0.85 },
        { kind: 'quadratic', x1: 64, y1: 61, cx: 67, cy: 64, x2: 70, y2: 66, style: 'detail', width: 0.85 },
        { kind: 'quadratic', x1: 72, y1: 57, cx: 76, cy: 59, x2: 79, y2: 61, style: 'detail', width: 0.8 },
        // Poils du sourcil
        { kind: 'quadratic', x1: 16, y1: 33, cx: 18, cy: 29, x2: 20, y2: 27, style: 'detail', width: 1.0 },
        { kind: 'quadratic', x1: 23, y1: 31, cx: 26, cy: 26, x2: 29, y2: 24, style: 'detail', width: 1.0 },
        { kind: 'quadratic', x1: 32, y1: 28, cx: 36, cy: 22, x2: 40, y2: 20, style: 'detail', width: 1.0 },
        { kind: 'quadratic', x1: 42, y1: 26, cx: 47, cy: 20, x2: 52, y2: 18, style: 'detail', width: 1.05 },
        { kind: 'quadratic', x1: 52, y1: 24, cx: 59, cy: 19, x2: 66, y2: 19, style: 'detail', width: 1.05 },
        { kind: 'quadratic', x1: 63, y1: 23, cx: 70, cy: 21, x2: 76, y2: 22, style: 'detail', width: 1.0 },
        { kind: 'quadratic', x1: 72, y1: 24, cx: 78, cy: 23, x2: 83, y2: 25, style: 'detail', width: 0.9 },
      ],
    },
    {
      title: 'Ombrage sphérique du blanc de l’œil et de la paupière',
      instruction: 'Ombre tout doucement les coins gauche et droit du blanc de l’œil ainsi que l’ombre portée par la paupière en haut de l’iris.',
      tip: 'C’est le secret n°1 du réalisme : le « blanc » de l’œil n’est jamais tout blanc !',
      phase: 'shading',
      paperTool: 'crosshatch',
      strokes: [
        ...shadedRegion(irisTopCastShadow, {
          fill: '#1e293b',
          fillOpacity: 0.34,
          hatchSpacing: 2.2,
          hatchAngle: 10,
          crossAngle: -30,
          hatchOpacity: 0.48,
        }),
        ...shadedRegion(scleraLeftShadow, {
          fill: '#64748b',
          fillOpacity: 0.18,
          hatchSpacing: 2.6,
          hatchAngle: 75,
          hatchOpacity: 0.38,
        }),
        ...shadedRegion(scleraRightShadow, {
          fill: '#64748b',
          fillOpacity: 0.22,
          hatchSpacing: 2.6,
          hatchAngle: -75,
          hatchOpacity: 0.42,
        }),
        ...contourShadingArcs(50, 50, 26, 21, 210, 330, 3, 2.2, { color: '#475569', opacity: 0.35 }),
      ],
    },
    {
      title: 'Reflet fenêtre brillant et éclat de l’iris',
      instruction: 'Garde la petite fenêtre blanche intacte au coin de la pupille et ajoute une étincelle ronde opposée en bas à droite.',
      tip: 'Ce double reflet dans le regard donne l’illusion magique que l’œil brille vraiment !',
      phase: 'highlights',
      paperTool: 'eraser-highlight',
      strokes: [
        { kind: 'polyline', points: [{ x: 40.5, y: 42.5 }, { x: 46.5, y: 41.5 }, { x: 45.8, y: 47 }, { x: 40, y: 47.2 }], closed: true, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'circle', cx: 56.5, cy: 55.5, r: 2.1, style: 'highlight', fill: '#ffffff', strokeNone: true },
        { kind: 'arc', cx: 50, cy: 50, rx: 11.5, ry: 11.5, startDeg: 35, endDeg: 145, style: 'highlight', width: 1.1, opacity: 0.7 },
        { kind: 'quadratic', x1: 28, y1: 56, cx: 45, cy: 65, x2: 66, y2: 62, style: 'highlight', width: 1.2, opacity: 0.85 },
      ],
    },
  ],
};

export const ADVANCED_DRAW_LESSONS: DrawLesson[] = [
  majesticWolf,
  snowyOwl,
  mangaWarrior,
  knightHelmet,
  alpineWaterfall,
  stormyLighthouse,
  pirateGalleon,
  steampunkLocomotive,
  facetedCrystal,
  majesticDragon,
  medievalCastle,
  realisticEye,
];
