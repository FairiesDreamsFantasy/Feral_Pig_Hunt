import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FeralPigColor,
  FeralPigPattern,
  FeralPigSize,
} from '../../General/index.tsx';
import { renderFeralPig } from '../../../Characters/Feral_Pigs/index.tsx';
import { configureHiDPICanvas } from '../../Visuals/Resolution/index.tsx';
import { LandingPageGeneral } from '../Landing_Page/General/index.tsx';
import {
  CATALOG_CONSTANTS,
  FeralPigCatalogEntry,
  SIZE_DISPLAY_LABELS,
  buildFeralPigScoreCatalog,
  toRenderablePigAttributes,
} from './General/index.tsx';

export * from './General/index.tsx';

interface FeralPigPreviewCanvasProps {
  entry: FeralPigCatalogEntry;
  phaseOffset: number;
}

const FeralPigPreviewCanvas: React.FC<FeralPigPreviewCanvasProps> = ({ entry, phaseOffset }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let animId = 0;
    let frame = 0;

    const renderLoop = () => {
      const ctx = configureHiDPICanvas(canvas, 96, 96);
      if (ctx) {
        ctx.fillStyle = '#05050a';
        ctx.fillRect(0, 0, 96, 96);

        // Subtle tactical reticle corners
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.28)';
        ctx.lineWidth = 1;
        ctx.strokeRect(4, 4, 88, 88);

        frame++;
        const t = phaseOffset + frame * 0.06;
        const gazeOffset = Math.sin(t * 0.55) * 0.85;
        const pig = toRenderablePigAttributes(entry, t, gazeOffset);
        renderFeralPig(ctx, pig);
      }
      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [entry, phaseOffset]);

  return (
    <canvas
      ref={canvasRef}
      width={96}
      height={96}
      aria-label={`${entry.title} animated sprite preview`}
      className="w-24 h-24 shrink-0 border border-[#2a2a3c] bg-[#05050a]"
    />
  );
};

export interface FeralPigsWithScoreValuesProps {
  onGoBack: () => void;
  onStartGame: () => void;
}

export const FeralPigsWithScoreValues: React.FC<FeralPigsWithScoreValuesProps> = ({
  onGoBack,
  onStartGame,
}) => {
  const catalog = useMemo(() => buildFeralPigScoreCatalog(), []);
  const [sizeFilter, setSizeFilter] = useState<'ALL' | FeralPigSize>('ALL');
  const [colorFilter, setColorFilter] = useState<'ALL' | FeralPigColor>('ALL');
  const [patternFilter, setPatternFilter] = useState<'ALL' | FeralPigPattern>('ALL');
  const [tuskFilter, setTuskFilter] = useState<'ALL' | number>('ALL');
  const [sortBy, setSortBy] = useState<'SCORE_DESC' | 'SCORE_ASC' | 'HP_DESC' | 'TUSK_DESC'>('SCORE_DESC');

  // Pagination state (12 items per page to prevent infinite scrolling)
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 12;

  const filteredCatalog = useMemo(() => {
    const matching = catalog.filter((item) => {
      if (sizeFilter !== 'ALL' && item.size !== sizeFilter) return false;
      if (colorFilter !== 'ALL' && item.color !== colorFilter) return false;
      if (patternFilter !== 'ALL' && item.pattern !== patternFilter) return false;
      if (tuskFilter !== 'ALL' && item.tuskInches !== tuskFilter) return false;
      return true;
    });

    return [...matching].sort((a, b) => {
      if (sortBy === 'SCORE_ASC') return a.scoreValue - b.scoreValue;
      if (sortBy === 'HP_DESC') return b.hp - a.hp || b.scoreValue - a.scoreValue;
      if (sortBy === 'TUSK_DESC') return b.tuskInches - a.tuskInches || b.scoreValue - a.scoreValue;
      return b.scoreValue - a.scoreValue || b.hp - a.hp;
    });
  }, [catalog, sizeFilter, colorFilter, patternFilter, tuskFilter, sortBy]);

  // Reset to page 1 whenever filters or sort change
  useEffect(() => {
    setCurrentPage(1);
  }, [sizeFilter, colorFilter, patternFilter, tuskFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredCatalog.length / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedCatalog = useMemo(() => {
    const start = (safeCurrentPage - 1) * itemsPerPage;
    return filteredCatalog.slice(start, start + itemsPerPage);
  }, [filteredCatalog, safeCurrentPage, itemsPerPage]);

  return (
    <div
      id="Feral_Pigs_With_Score_Values_Page"
      className="min-h-screen w-full flex flex-col justify-between bg-black text-white px-4 py-8 max-w-6xl mx-auto"
    >
      <header className="text-center space-y-3 border-b border-[#1f1f2e] pb-6">
        <h1 className="text-3xl md:text-4xl font-black tracking-widest text-[#39ff14] pixel-font glow-green">
          Feral Pigs With Score Values
        </h1>
        <p className="text-xs md:text-sm font-mono text-[#00f0ff] max-w-3xl mx-auto leading-relaxed">
          Complete field index of Feral Pig color coats, patterns, scientific tusk lengths (2&quot; to 16&quot;), variable HP armor ratings, and balanced combat score values. Intercepting any pig mid-dive awards an extra +{CATALOG_CONSTANTS.DIVING_INTERCEPT_BONUS} PTS.
        </p>
      </header>

      <main className="my-8 space-y-8 flex-1">
        <section
          aria-labelledby="Size_Classification_Heading"
          className="bg-[#0e0e17] border border-[#2a2a3c] p-5 space-y-4"
        >
          <h2
            id="Size_Classification_Heading"
            className="text-sm md:text-base font-bold uppercase tracking-widest text-[#ffe600] pixel-font"
          >
            Scientific Size, Tusk Range &amp; Base HP Matrix
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
            {[
              FeralPigSize.SMALL,
              FeralPigSize.MEDIUM,
              FeralPigSize.LARGE,
              FeralPigSize.GIANT,
            ].map((sz) => {
              const tusks = CATALOG_CONSTANTS.SCIENTIFIC_TUSK_INCHES_BY_SIZE[sz];
              return (
                <article key={sz} className="bg-black/70 border border-gray-800 p-3 space-y-1.5">
                  <h3 className="text-[#39ff14] font-bold uppercase">{SIZE_DISPLAY_LABELS[sz]}</h3>
                  <p className="text-gray-300">
                    Base Score: <strong className="text-[#ffe600]">{CATALOG_CONSTANTS.PIG_SIZE_BASE_POINTS[sz]} PTS</strong>
                  </p>
                  <p className="text-gray-300">
                    Base HP: <strong className="text-[#ff5555]">{CATALOG_CONSTANTS.PIG_SIZE_BASE_HP[sz]} HP</strong>
                  </p>
                  <p className="text-gray-400">
                    Tusks: {tusks[0]}&quot; – {tusks[tusks.length - 1]}&quot;
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="Catalog_Filter_Heading"
          className="bg-[#0a0a12] border border-[#1f1f2e] p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="Catalog_Filter_Heading"
              className="text-sm font-bold uppercase tracking-wider text-[#00f0ff] font-mono"
            >
              Filter &amp; Sort Variants ({filteredCatalog.length} total, Page {safeCurrentPage} of {totalPages})
            </h2>
            {(sizeFilter !== 'ALL' ||
              colorFilter !== 'ALL' ||
              patternFilter !== 'ALL' ||
              tuskFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSizeFilter('ALL');
                  setColorFilter('ALL');
                  setPatternFilter('ALL');
                  setTuskFilter('ALL');
                }}
                className="text-xs font-mono px-3 py-1 border border-[#00f0ff] text-[#00f0ff] hover:bg-[#00f0ff]/10 cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>

          <fieldset className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 font-mono text-xs">
            <legend className="sr-only">Feral Pig Variant Filters</legend>

            <label className="flex flex-col gap-1">
              <span className="text-gray-400 uppercase">Size</span>
              <select
                value={sizeFilter}
                onChange={(e) => setSizeFilter(e.target.value as 'ALL' | FeralPigSize)}
                className="bg-black border border-gray-700 text-white px-2.5 py-2"
              >
                <option value="ALL">All Sizes</option>
                {Object.values(FeralPigSize).map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-gray-400 uppercase">Color</span>
              <select
                value={colorFilter}
                onChange={(e) => setColorFilter(e.target.value as 'ALL' | FeralPigColor)}
                className="bg-black border border-gray-700 text-white px-2.5 py-2"
              >
                <option value="ALL">All 23 Colors</option>
                {Object.values(FeralPigColor).map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-gray-400 uppercase">Coat Pattern</span>
              <select
                value={patternFilter}
                onChange={(e) => setPatternFilter(e.target.value as 'ALL' | FeralPigPattern)}
                className="bg-black border border-gray-700 text-white px-2.5 py-2"
              >
                <option value="ALL">All 8 Patterns</option>
                {Object.values(FeralPigPattern).map((pat) => (
                  <option key={pat} value={pat}>
                    {pat}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-gray-400 uppercase">Tusk Length</span>
              <select
                value={tuskFilter === 'ALL' ? 'ALL' : String(tuskFilter)}
                onChange={(e) =>
                  setTuskFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
                }
                className="bg-black border border-gray-700 text-white px-2.5 py-2"
              >
                <option value="ALL">All Tusks (2&quot;–16&quot;)</option>
                {CATALOG_CONSTANTS.ALL_SCIENTIFIC_TUSK_INCHES.map((inches) => (
                  <option key={inches} value={inches}>
                    {inches}&quot; Tusks
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-gray-400 uppercase">Sort By</span>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as 'SCORE_DESC' | 'SCORE_ASC' | 'HP_DESC' | 'TUSK_DESC'
                  )
                }
                className="bg-black border border-gray-700 text-white px-2.5 py-2"
              >
                <option value="SCORE_DESC">Highest Score First</option>
                <option value="SCORE_ASC">Lowest Score First</option>
                <option value="HP_DESC">Highest HP First</option>
                <option value="TUSK_DESC">Longest Tusks First</option>
              </select>
            </label>
          </fieldset>
        </section>

        <section aria-labelledby="Feral_Pigs_List_Heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2
              id="Feral_Pigs_List_Heading"
              className="text-base md:text-lg font-bold uppercase tracking-widest text-white pixel-font"
            >
              Feral Pig Variants Directory (Page {safeCurrentPage} of {totalPages})
            </h2>
            <span className="text-xs font-mono text-gray-400">
              Showing {(safeCurrentPage - 1) * itemsPerPage + 1}–
              {Math.min(safeCurrentPage * itemsPerPage, filteredCatalog.length)} of {filteredCatalog.length}
            </span>
          </div>

          {paginatedCatalog.length === 0 ? (
            <p className="font-mono text-sm text-gray-400 bg-[#0e0e17] border border-[#2a2a3c] p-6 text-center">
              No feral pig variants match the selected filter combination.
            </p>
          ) : (
            <ul
              id="Feral_Pigs_Score_List"
              role="list"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {paginatedCatalog.map((entry, idx) => (
                <li key={entry.id}>
                  <article className="h-full bg-[#0d0d16] border border-[#2a2a3c] hover:border-[#00f0ff] transition p-4 flex flex-col justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <FeralPigPreviewCanvas entry={entry} phaseOffset={idx * 0.45} />
                      <div className="min-w-0 flex-1 space-y-1">
                        <h3 className="text-sm font-bold text-white font-mono leading-snug">
                          {entry.title}
                        </h3>
                        <p className="text-[11px] font-mono text-[#00f0ff]">{entry.tierLabel}</p>
                        <p className="text-lg font-black text-[#ffe600] pixel-font pt-1">
                          {entry.scoreValue.toLocaleString()} PTS
                        </p>
                      </div>
                    </div>

                    <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#1f1f2e] pt-3 text-xs font-mono">
                      <div>
                        <dt className="text-gray-400">Size</dt>
                        <dd className="text-gray-100 font-semibold">{entry.size}</dd>
                      </div>
                      <div>
                        <dt className="text-gray-400">Color &amp; Pattern</dt>
                        <dd className="text-gray-100 font-semibold">
                          {entry.color} / {entry.pattern}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-gray-400">Scientific Tusk Length</dt>
                        <dd className="text-[#39ff14] font-bold">{entry.tuskInches}&quot; Ivory Tusks</dd>
                      </div>
                      <div>
                        <dt className="text-gray-400">Dive Intercept Value</dt>
                        <dd className="text-[#ffe600] font-semibold">
                          {entry.diveBonusScore.toLocaleString()} PTS
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-gray-400 mb-1">
                          Durability (HP): <strong className="text-[#ff5555]">{entry.hp} HP</strong>
                        </dt>
                        <dd className="flex items-center gap-1" aria-label={`${entry.hp} hit points`}>
                          {Array.from({ length: entry.hp }).map((_, hpIdx) => (
                            <span
                              key={hpIdx}
                              className="inline-block h-2.5 flex-1 max-w-5 bg-[#39ff14] border border-[#145214]"
                            />
                          ))}
                        </dd>
                      </div>
                    </dl>
                  </article>
                </li>
              ))}
            </ul>
          )}

          {/* Pagination Navigation Controls (Scientific alternative to infinite scroll) */}
          {totalPages > 1 && (
            <nav
              id="Catalog_Pagination_Controls"
              aria-label="Feral Pig Catalog Pagination"
              className="flex items-center justify-center gap-2 pt-6 font-mono text-xs"
            >
              <button
                type="button"
                onClick={() => setCurrentPage(1)}
                disabled={safeCurrentPage === 1}
                className="px-3 py-2 bg-[#0d0d1a] border border-gray-700 text-[#00f0ff] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#00f0ff]/10 cursor-pointer"
              >
                First
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safeCurrentPage === 1}
                className="px-3 py-2 bg-[#0d0d1a] border border-gray-700 text-[#00f0ff] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#00f0ff]/10 cursor-pointer"
              >
                Previous
              </button>

              <div className="px-4 py-2 bg-black border border-[#2a2a3c] text-white font-bold">
                Page {safeCurrentPage} of {totalPages}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safeCurrentPage === totalPages}
                className="px-3 py-2 bg-[#0d0d1a] border border-gray-700 text-[#00f0ff] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#00f0ff]/10 cursor-pointer"
              >
                Next
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(totalPages)}
                disabled={safeCurrentPage === totalPages}
                className="px-3 py-2 bg-[#0d0d1a] border border-gray-700 text-[#00f0ff] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#00f0ff]/10 cursor-pointer"
              >
                Last
              </button>
            </nav>
          )}
        </section>

        <nav
          id="Feral_Pigs_Scores_Actions"
          aria-label="Feral Pigs Score Page Navigation"
          className="flex flex-row flex-wrap items-center justify-center gap-4 pt-6 border-t border-[#1f1f2e]"
        >
          <button
            id="Go_Back_Btn"
            type="button"
            onClick={onGoBack}
            className="px-6 py-4 bg-[#0d0d1a] border-2 border-[#00f0ff] text-[#00f0ff] hover:bg-[#00f0ff]/10 text-sm md:text-base font-bold uppercase tracking-widest pixel-font transition shadow-[0_0_15px_rgba(0,240,255,0.3)] cursor-pointer"
          >
            Go Back
          </button>
          <button
            id="Start_Game_From_Scores_Btn"
            type="button"
            onClick={onStartGame}
            className="px-8 py-4 bg-[#39ff14] text-black hover:bg-[#32e012] text-sm md:text-base font-bold uppercase tracking-widest pixel-font transition shadow-[0_0_20px_rgba(57,255,20,0.6)] cursor-pointer"
          >
            Start Game
          </button>
        </nav>
      </main>

      <footer className="text-center border-t border-[#1f1f2e] pt-6 mt-8">
        <p className="text-xs font-mono text-gray-500">{LandingPageGeneral.license}</p>
      </footer>
    </div>
  );
};

export default FeralPigsWithScoreValues;
