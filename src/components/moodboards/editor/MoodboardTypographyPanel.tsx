
"use client";

import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
} from "lucide-react";

type MoodboardTypographyPanelProps = {
  fontFamily: string;
  fontSize: number;
  fontWeight: string | number;
  fontStyle: string;
  fill: string;
  textAlign: string;
  charSpacing: number;
  opacity: number;
  onFontFamilyChange: (value: string) => void;
  onFontSizeChange: (value: number) => void;
  onBoldChange: () => void;
  onItalicChange: () => void;
  onFillChange: (value: string) => void;
  onAlignmentChange: (value: string) => void;
  onCharSpacingChange: (value: number) => void;
  onOpacityChange: (value: number) => void;
};

const fontOptions = [
  "Cormorant Garamond",
  "DM Sans",
  "Georgia",
  "Arial",
  "Times New Roman",
  "Verdana",
];

export default function MoodboardTypographyPanel({
  fontFamily,
  fontSize,
  fontWeight,
  fontStyle,
  fill,
  textAlign,
  charSpacing,
  opacity,
  onFontFamilyChange,
  onFontSizeChange,
  onBoldChange,
  onItalicChange,
  onFillChange,
  onAlignmentChange,
  onCharSpacingChange,
  onOpacityChange,
}: MoodboardTypographyPanelProps) {
  const isBold =
    fontWeight === "bold" ||
    (typeof fontWeight === "number" && fontWeight >= 600);

  const isItalic = fontStyle === "italic";

  return (
    <aside className="w-full rounded-2xl border border-[#EAE5DC] bg-[#FFFEFA] p-5 shadow-sm lg:w-72">
      <div className="mb-5">
        <h2 className="font-serif text-lg text-[#403B35]">
          Typography
        </h2>
        <p className="mt-1 text-xs text-[#999184]">
          Refine the look of your text.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <label className="mb-2 block text-xs font-medium text-[#77766C]">
            Font family
          </label>

          <select
            value={fontFamily}
            onChange={(event) =>
              onFontFamilyChange(event.target.value)
            }
            className="w-full rounded-xl border border-[#EAE5DC] bg-white px-3 py-2.5 text-sm text-[#514B42] outline-none focus:border-[#89947A]"
          >
            {fontOptions.map((font) => (
              <option key={font} value={font}>
                {font}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-[#77766C]">
            Font size
          </label>

          <div className="flex items-center gap-3">
            <input
              type="range"
              min="10"
              max="100"
              value={fontSize}
              onChange={(event) =>
                onFontSizeChange(Number(event.target.value))
              }
              className="w-full accent-[#89947A]"
            />

            <span className="w-10 text-right text-xs text-[#625B51]">
              {fontSize}
            </span>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-[#77766C]">
            Text style
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onBoldChange}
              aria-label="Toggle bold"
              aria-pressed={isBold}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border transition ${
                isBold
                  ? "border-[#89947A] bg-[#EFF1E9] text-[#748065]"
                  : "border-[#EAE5DC] text-[#625B51] hover:bg-[#F0EEE7]"
              }`}
            >
              <Bold size={17} />
            </button>

            <button
              type="button"
              onClick={onItalicChange}
              aria-label="Toggle italic"
              aria-pressed={isItalic}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border transition ${
                isItalic
                  ? "border-[#89947A] bg-[#EFF1E9] text-[#748065]"
                  : "border-[#EAE5DC] text-[#625B51] hover:bg-[#F0EEE7]"
              }`}
            >
              <Italic size={17} />
            </button>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-[#77766C]">
            Text colour
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-[#EAE5DC] p-2">
            <input
              type="color"
              value={
                /^#[0-9A-Fa-f]{6}$/.test(fill) ? fill : "#514B42"
              }
              onChange={(event) => onFillChange(event.target.value)}
              aria-label="Choose text colour"
              className="h-8 w-9 cursor-pointer rounded-md border-0 bg-transparent p-0"
            />

            <span className="text-xs uppercase text-[#625B51]">
              {fill}
            </span>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-[#77766C]">
            Alignment
          </label>

          <div className="flex gap-2">
            {[
              { value: "left", icon: AlignLeft },
              { value: "center", icon: AlignCenter },
              { value: "right", icon: AlignRight },
            ].map(({ value, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => onAlignmentChange(value)}
                aria-label={`Align ${value}`}
                aria-pressed={textAlign === value}
                className={`flex h-10 flex-1 items-center justify-center rounded-lg border transition ${
                  textAlign === value
                    ? "border-[#89947A] bg-[#EFF1E9] text-[#748065]"
                    : "border-[#EAE5DC] text-[#625B51] hover:bg-[#F0EEE7]"
                }`}
              >
                <Icon size={17} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-[#77766C]">
            Letter spacing
          </label>

          <div className="flex items-center gap-3">
            <input
              type="range"
              min="-100"
              max="500"
              step="10"
              value={charSpacing}
              onChange={(event) =>
                onCharSpacingChange(Number(event.target.value))
              }
              className="w-full accent-[#89947A]"
            />

            <span className="w-12 text-right text-xs text-[#625B51]">
              {charSpacing}
            </span>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-[#77766C]">
            Opacity
          </label>

          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="100"
              value={Math.round(opacity * 100)}
              onChange={(event) =>
                onOpacityChange(Number(event.target.value) / 100)
              }
              className="w-full accent-[#89947A]"
            />

            <span className="w-10 text-right text-xs text-[#625B51]">
              {Math.round(opacity * 100)}%
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
