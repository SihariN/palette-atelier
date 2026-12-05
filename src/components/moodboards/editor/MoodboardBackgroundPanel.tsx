
"use client";

import { useState } from "react";

export type BackgroundCategory =
  | "solid"
  | "gradients"
  | "patterns"
  | "paper"
  | "elegant"
  | "glitter";

export type MoodboardBackgroundSettings = {
  category: BackgroundCategory;
  presetId: string;
  baseColor: string;
  accentColor: string;
  effect:
    | "none"
    | "dots"
    | "grid"
    | "stripes"
    | "paper"
    | "neon"
    | "aurora"
    | "glitter";
  gradient: "none" | "linear" | "radial";
  gradientDirection: "diagonal" | "horizontal" | "vertical";
};

type BackgroundPreset = {
  id: string;
  name: string;
  baseColor: string;
  accentColor: string;
  effect: MoodboardBackgroundSettings["effect"];
  gradient: MoodboardBackgroundSettings["gradient"];
  gradientDirection?: MoodboardBackgroundSettings["gradientDirection"];
};

type MoodboardBackgroundPanelProps = {
  onApply: (settings: MoodboardBackgroundSettings) => void;
  initialSettings?: MoodboardBackgroundSettings;
};

const categories: {
  id: BackgroundCategory;
  label: string;
  description: string;
}[] = [
  {
    id: "solid",
    label: "Solid colours",
    description: "Simple, beautiful colours",
  },
  {
    id: "gradients",
    label: "Gradients",
    description: "Soft colour transitions",
  },
  {
    id: "patterns",
    label: "Patterns",
    description: "Dots, grids and stripes",
  },
  {
    id: "paper",
    label: "Paper textures",
    description: "Natural, tactile finishes",
  },
  {
    id: "elegant",
    label: "Elegant effects",
    description: "Subtle light and glow",
  },
  {
    id: "glitter",
    label: "Glitter",
    description: "Delicate shimmer and sparkle",
  },
];

const presets: Record<BackgroundCategory, BackgroundPreset[]> = {
  solid: [
    {
      id: "cream",
      name: "Warm Cream",
      baseColor: "#FFFEFA",
      accentColor: "#FFFEFA",
      effect: "none",
      gradient: "none",
    },
    {
      id: "ivory",
      name: "Soft Ivory",
      baseColor: "#F4F0E8",
      accentColor: "#F4F0E8",
      effect: "none",
      gradient: "none",
    },
    {
      id: "sage",
      name: "Sage",
      baseColor: "#DCE3D5",
      accentColor: "#DCE3D5",
      effect: "none",
      gradient: "none",
    },
    {
      id: "rose",
      name: "Dusty Rose",
      baseColor: "#EBD8D6",
      accentColor: "#EBD8D6",
      effect: "none",
      gradient: "none",
    },
    {
      id: "lavender",
      name: "Lavender",
      baseColor: "#E4DFEF",
      accentColor: "#E4DFEF",
      effect: "none",
      gradient: "none",
    },
    {
      id: "peach",
      name: "Soft Peach",
      baseColor: "#F5DFD0",
      accentColor: "#F5DFD0",
      effect: "none",
      gradient: "none",
    },
    {
      id: "sand",
      name: "Sand",
      baseColor: "#E9DFC9",
      accentColor: "#E9DFC9",
      effect: "none",
      gradient: "none",
    },
    {
      id: "charcoal",
      name: "Charcoal",
      baseColor: "#303033",
      accentColor: "#303033",
      effect: "none",
      gradient: "none",
    },
  ],

  gradients: [
    {
      id: "sunset",
      name: "Soft Sunset",
      baseColor: "#F5D9C9",
      accentColor: "#DCCCEB",
      effect: "none",
      gradient: "linear",
      gradientDirection: "diagonal",
    },
    {
      id: "sage-mist",
      name: "Sage Mist",
      baseColor: "#DDE7D8",
      accentColor: "#F5F0E5",
      effect: "none",
      gradient: "linear",
      gradientDirection: "horizontal",
    },
    {
      id: "rose-cloud",
      name: "Rose Cloud",
      baseColor: "#EBD5D9",
      accentColor: "#F8EDE7",
      effect: "none",
      gradient: "linear",
      gradientDirection: "vertical",
    },
    {
      id: "lavender-dream",
      name: "Lavender Dream",
      baseColor: "#D8D0EB",
      accentColor: "#F3E6EA",
      effect: "none",
      gradient: "radial",
    },
    {
      id: "ocean",
      name: "Quiet Ocean",
      baseColor: "#B9D5D7",
      accentColor: "#E3E8E5",
      effect: "none",
      gradient: "linear",
      gradientDirection: "diagonal",
    },
    {
      id: "midnight",
      name: "Midnight Glow",
      baseColor: "#30334D",
      accentColor: "#82769E",
      effect: "none",
      gradient: "radial",
    },
  ],

  patterns: [
    {
      id: "soft-dots",
      name: "Soft Dots",
      baseColor: "#FFFEFA",
      accentColor: "#D9D4C9",
      effect: "dots",
      gradient: "none",
    },
    {
      id: "sage-grid",
      name: "Sage Grid",
      baseColor: "#E8EDE3",
      accentColor: "#AAB7A0",
      effect: "grid",
      gradient: "none",
    },
    {
      id: "fine-stripes",
      name: "Fine Stripes",
      baseColor: "#F8F1EB",
      accentColor: "#DCC9C1",
      effect: "stripes",
      gradient: "none",
    },
    {
      id: "rose-dots",
      name: "Rose Dots",
      baseColor: "#F3E5E2",
      accentColor: "#D7B9B6",
      effect: "dots",
      gradient: "none",
    },
  ],

  paper: [
    {
      id: "handmade",
      name: "Handmade Paper",
      baseColor: "#F1E9D9",
      accentColor: "#D8CBB4",
      effect: "paper",
      gradient: "none",
    },
    {
      id: "linen",
      name: "Natural Linen",
      baseColor: "#E9E2D5",
      accentColor: "#CFC4B3",
      effect: "paper",
      gradient: "none",
    },
    {
      id: "parchment",
      name: "Parchment",
      baseColor: "#E8D8B9",
      accentColor: "#CDB58D",
      effect: "paper",
      gradient: "none",
    },
    {
      id: "recycled",
      name: "Recycled Paper",
      baseColor: "#DDE0D1",
      accentColor: "#B5BEA8",
      effect: "paper",
      gradient: "none",
    },
    {
      id: "soft-grain",
      name: "Soft Grain",
      baseColor: "#F4EFE8",
      accentColor: "#D9D0C4",
      effect: "paper",
      gradient: "none",
    },
  ],

  elegant: [
    {
      id: "neon-rose",
      name: "Rose Light Rays",
      baseColor: "#292333",
      accentColor: "#F09AC8",
      effect: "neon",
      gradient: "radial",
    },
    {
      id: "violet-glow",
      name: "Violet Glow",
      baseColor: "#242039",
      accentColor: "#A995ED",
      effect: "neon",
      gradient: "radial",
    },
    {
      id: "aurora",
      name: "Soft Aurora",
      baseColor: "#202D35",
      accentColor: "#8BCBC0",
      effect: "aurora",
      gradient: "linear",
      gradientDirection: "diagonal",
    },
    {
      id: "golden-light",
      name: "Golden Light",
      baseColor: "#37302A",
      accentColor: "#E6C68B",
      effect: "neon",
      gradient: "radial",
    },
  ],

  glitter: [
    {
      id: "gold-glitter",
      name: "Champagne Gold",
      baseColor: "#F3EBDD",
      accentColor: "#C49A52",
      effect: "glitter",
      gradient: "none",
    },
    {
      id: "silver-glitter",
      name: "Silver Shimmer",
      baseColor: "#E9E9EA",
      accentColor: "#AEB4BC",
      effect: "glitter",
      gradient: "none",
    },
    {
      id: "rose-glitter",
      name: "Rose Gold",
      baseColor: "#F0DCD8",
      accentColor: "#C98F87",
      effect: "glitter",
      gradient: "none",
    },
    {
      id: "midnight-glitter",
      name: "Midnight Sparkle",
      baseColor: "#303044",
      accentColor: "#D6C1F0",
      effect: "glitter",
      gradient: "none",
    },
  ],
};

function getPreviewStyle(preset: BackgroundPreset): React.CSSProperties {
  if (preset.gradient === "radial") {
    return {
      background: `radial-gradient(circle, ${preset.accentColor}, ${preset.baseColor})`,
    };
  }

  if (preset.gradient === "linear") {
    const direction =
      preset.gradientDirection === "horizontal"
        ? "to right"
        : preset.gradientDirection === "vertical"
          ? "to bottom"
          : "to bottom right";

    return {
      background: `linear-gradient(${direction}, ${preset.baseColor}, ${preset.accentColor})`,
    };
  }

  if (preset.effect === "dots") {
    return {
      backgroundColor: preset.baseColor,
      backgroundImage: `radial-gradient(${preset.accentColor} 1px, transparent 1px)`,
      backgroundSize: "12px 12px",
    };
  }

  if (preset.effect === "grid") {
    return {
      backgroundColor: preset.baseColor,
      backgroundImage: `linear-gradient(${preset.accentColor} 1px, transparent 1px), linear-gradient(90deg, ${preset.accentColor} 1px, transparent 1px)`,
      backgroundSize: "14px 14px",
    };
  }

  if (preset.effect === "stripes") {
    return {
      backgroundColor: preset.baseColor,
      backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 7px, ${preset.accentColor}55 7px, ${preset.accentColor}55 8px)`,
    };
  }

  if (preset.effect === "neon" || preset.effect === "aurora") {
    return {
      background: `radial-gradient(ellipse at 75% 20%, ${preset.accentColor} 0%, transparent 55%), ${preset.baseColor}`,
    };
  }

  if (preset.effect === "glitter") {
    return {
      backgroundColor: preset.baseColor,
      backgroundImage: `radial-gradient(${preset.accentColor} 1px, transparent 1.5px), radial-gradient(#FFFFFF 1px, transparent 1.5px)`,
      backgroundSize: "17px 17px, 23px 23px",
      backgroundPosition: "0 0, 8px 10px",
    };
  }

  if (preset.effect === "paper") {
    return {
      backgroundColor: preset.baseColor,
      backgroundImage: `radial-gradient(${preset.accentColor}33 0.7px, transparent 0.7px)`,
      backgroundSize: "5px 5px",
    };
  }

  return {
    backgroundColor: preset.baseColor,
  };
}

export default function MoodboardBackgroundPanel({
  onApply,
  initialSettings,
}: MoodboardBackgroundPanelProps) {
  const [activeCategory, setActiveCategory] =
    useState<BackgroundCategory>(initialSettings?.category ?? "solid");

  const [selectedPreset, setSelectedPreset] =
    useState<string>(initialSettings?.presetId ?? "cream");

  const [customColor, setCustomColor] = useState(
    initialSettings?.baseColor ?? "#FFFEFA"
  );

  const categoryPresets = presets[activeCategory];

  const currentPreset =
    categoryPresets.find((preset) => preset.id === selectedPreset) ??
    categoryPresets[0];

  const handleCategoryChange = (category: BackgroundCategory) => {
    setActiveCategory(category);
    setSelectedPreset(presets[category][0].id);
  };

  const handleApply = () => {
    const settings: MoodboardBackgroundSettings = {
      category: activeCategory,
      presetId:
        activeCategory === "solid" && selectedPreset === "custom"
          ? "custom"
          : currentPreset.id,
      baseColor:
        activeCategory === "solid" && selectedPreset === "custom"
          ? customColor
          : currentPreset.baseColor,
      accentColor:
        activeCategory === "solid" && selectedPreset === "custom"
          ? customColor
          : currentPreset.accentColor,
      effect: currentPreset.effect,
      gradient: currentPreset.gradient,
      gradientDirection: currentPreset.gradientDirection ?? "diagonal",
    };

    onApply(settings);
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-serif text-xl text-[#39372F]">
          Background Studio
        </h3>
        <p className="mt-1 text-xs leading-5 text-[#89867E]">
          Give your moodboard the perfect atmosphere.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => handleCategoryChange(category.id)}
            className={`rounded-xl border px-3 py-3 text-left transition ${
              activeCategory === category.id
                ? "border-[#89947A] bg-[#89947A]/10"
                : "border-[#EAE7E0] bg-white hover:border-[#C8C5BB]"
            }`}
          >
            <span className="block text-sm font-medium text-[#39372F]">
              {category.label}
            </span>
            <span className="mt-1 block text-[10px] leading-4 text-[#89867E]">
              {category.description}
            </span>
          </button>
        ))}
      </div>

      <div>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#89867E]">
          Choose a style
        </h4>

        <div className="grid grid-cols-2 gap-3">
          {categoryPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setSelectedPreset(preset.id)}
              className={`overflow-hidden rounded-xl border text-left transition ${
                selectedPreset === preset.id
                  ? "border-[#89947A] ring-2 ring-[#89947A]/20"
                  : "border-[#EAE7E0] hover:border-[#C8C5BB]"
              }`}
            >
              <div
                className="h-20 w-full"
                style={getPreviewStyle(preset)}
              />

              <div className="px-2.5 py-2">
                <span className="block text-xs font-medium text-[#39372F]">
                  {preset.name}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {activeCategory === "solid" && (
        <div className="rounded-xl border border-[#EAE7E0] bg-white p-3">
          <label
            htmlFor="moodboard-custom-background"
            className="block text-xs font-medium text-[#555249]"
          >
            Or choose your own colour
          </label>

          <div className="mt-3 flex items-center gap-3">
            <input
              id="moodboard-custom-background"
              type="color"
              value={customColor}
              onChange={(event) => {
                setCustomColor(event.target.value);
                setSelectedPreset("custom");
              }}
              className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent"
            />

            <span className="text-xs font-medium uppercase text-[#77746C]">
              {customColor}
            </span>
          </div>

          {selectedPreset === "custom" && (
            <p className="mt-2 text-[11px] text-[#89947A]">
              Your custom colour is selected.
            </p>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={handleApply}
        className="w-full rounded-xl bg-[#89947A] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#78856A]"
      >
        Apply background
      </button>
    </div>
  );
}
