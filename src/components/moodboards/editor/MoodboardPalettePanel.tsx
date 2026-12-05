
"use client";

import { useEffect, useState } from "react";
import { Check, Plus, Palette } from "lucide-react";
import {
  getSavedPalettes,
  subscribeToPaletteChanges,
  type SavedPalette,
} from "@/lib/palette-storage";

type MoodboardPalettePanelProps = {
  onImportPalette: (palette: SavedPalette) => void;
};

export default function MoodboardPalettePanel({
  onImportPalette,
}: MoodboardPalettePanelProps) {
  const [palettes, setPalettes] = useState<SavedPalette[]>([]);
  const [selectedPaletteId, setSelectedPaletteId] = useState<string | null>(
    null
  );

  useEffect(() => {
    const loadPalettes = () => {
      setPalettes(getSavedPalettes());
    };

    loadPalettes();

    const unsubscribe = subscribeToPaletteChanges(loadPalettes);

    return unsubscribe;
  }, []);

  const handleImport = (palette: SavedPalette) => {
    onImportPalette(palette);
    setSelectedPaletteId(palette.id);

    window.setTimeout(() => {
      setSelectedPaletteId((current) =>
        current === palette.id ? null : current
      );
    }, 1500);
  };

  return (
    <aside className="w-full rounded-2xl border border-[#EAE5DC] bg-[#FFFEFA] p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF1E9] text-[#748065]">
          <Palette size={17} />
        </div>

        <div>
          <h2 className="font-serif text-lg text-[#403B35]">
            Palette Library
          </h2>
          <p className="text-xs text-[#999184]">
            Bring your saved colours into your board.
          </p>
        </div>
      </div>

      {palettes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DED8CC] px-4 py-8 text-center">
          <Palette
            size={25}
            className="mx-auto mb-3 text-[#B5AD9F]"
          />

          <p className="text-sm font-medium text-[#625B51]">
            No saved palettes yet
          </p>

          <p className="mt-1 text-xs leading-relaxed text-[#999184]">
            Create and save a palette in Palette Studio or Image Extractor,
            and it will appear here.
          </p>
        </div>
      ) : (
        <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
          {palettes.map((palette) => (
            <div
              key={palette.id}
              className="rounded-xl border border-[#EAE5DC] p-3 transition hover:border-[#C9CEBC]"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium text-[#514B42]">
                  {palette.name}
                </p>

                <span className="shrink-0 text-[10px] uppercase tracking-wide text-[#999184]">
                  {palette.source === "studio" ? "Studio" : "Extractor"}
                </span>
              </div>

              <div className="mb-3 flex h-10 overflow-hidden rounded-lg">
                {palette.colors.map((color, index) => (
                  <div
                    key={`${palette.id}-${index}`}
                    className="min-w-0 flex-1"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#999184]">
                  {palette.colors.length} colours
                </span>

                <button
                  type="button"
                  onClick={() => handleImport(palette)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#89947A] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#758167]"
                >
                  {selectedPaletteId === palette.id ? (
                    <>
                      <Check size={13} />
                      Imported
                    </>
                  ) : (
                    <>
                      <Plus size={13} />
                      Import palette
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
