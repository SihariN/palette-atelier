
"use client";

import { Check } from "lucide-react";
import { moodboardTemplates } from "./templates/templateData";

type MoodboardTemplatesProps = {
  selectedTemplate: string;
  onSelect: (templateId: string) => void;
};

export default function MoodboardTemplates({
  selectedTemplate,
  onSelect,
}: MoodboardTemplatesProps) {
  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-serif text-2xl text-[#403B35]">
          Choose a starting point
        </h3>
        <p className="mt-1 text-sm text-[#898176]">
          Start with a curated layout, then make it your own.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {moodboardTemplates.map((template) => {
          const isSelected = selectedTemplate === template.id;

          return (
            <button
              key={template.id}
              type="button"
              onClick={() => onSelect(template.id)}
              aria-pressed={isSelected}
              className={`group overflow-hidden rounded-2xl border bg-[#FFFEFA] text-left transition-all duration-200 ${
                isSelected
                  ? "border-[#89947A] ring-2 ring-[#89947A]/20 shadow-md"
                  : "border-[#EAE5DC] hover:-translate-y-1 hover:border-[#C9C2B5] hover:shadow-md"
              }`}
            >
              <div
                className="relative aspect-[4/3] overflow-hidden p-4"
                style={{ backgroundColor: template.backgroundColor }}
              >
                <div className="absolute inset-3 flex flex-col gap-2">
                  {template.elements
                    .filter((element) => element.type !== "text")
                    .slice(0, 6)
                    .map((element, index) => {
                      if (element.type === "rectangle") {
                        return (
                          <div
                            key={index}
                            className="absolute rounded-sm"
                            style={{
                              left: `${(element.x / template.width) * 100}%`,
                              top: `${(element.y / template.height) * 100}%`,
                              width: `${(element.width / template.width) * 100}%`,
                              height: `${(element.height / template.height) * 100}%`,
                              backgroundColor: element.fill,
                            }}
                          />
                        );
                      }

                      if (element.type === "circle") {
                        return (
                          <div
                            key={index}
                            className="absolute rounded-full"
                            style={{
                              left: `${(element.x / template.width) * 100}%`,
                              top: `${(element.y / template.height) * 100}%`,
                              width: `${((element.radius * 2) / template.width) * 100}%`,
                              aspectRatio: "1",
                              backgroundColor: element.fill,
                            }}
                          />
                        );
                      }

                      return null;
                    })}
                </div>

                {isSelected && (
                  <div className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#89947A] text-white shadow-sm">
                    <Check size={15} />
                  </div>
                )}
              </div>

              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-medium text-[#403B35]">
                    {template.name}
                  </h4>
                  <span className="rounded-full bg-[#F3F0E9] px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-[#817A6F]">
                    {template.category}
                  </span>
                </div>

                <p className="min-h-10 text-xs leading-relaxed text-[#898176]">
                  {template.description}
                </p>

                <div className="flex items-center gap-1.5">
                  {template.previewColors.map((color, index) => (
                    <span
                      key={index}
                      className="h-5 w-5 rounded-full border border-black/5"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                  <span className="ml-auto text-[10px] text-[#A29A8E]">
                    {template.width} × {template.height}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
