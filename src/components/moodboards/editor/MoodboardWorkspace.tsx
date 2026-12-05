
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Check,
  LayoutGrid,
  ImagePlus,
  Type,
  AlignLeft,
  StickyNote,
  Plus,
  ZoomIn,
  ZoomOut,
  Layers,
  Palette,
  SlidersHorizontal,
  Eye,
  EyeOff,
  Trash2,
  Undo2,
  Redo2,
  Save,
  Sparkles,
  Download,
  FileImage,
  FileText,
} from "lucide-react";
import type { Canvas as FabricCanvas } from "fabric";
import {
  moodboardTemplates,
  type MoodboardTemplate,
} from "../templates/templateData";
import MoodboardTypographyPanel from "./MoodboardTypographyPanel";
import MoodboardPalettePanel from "./MoodboardPalettePanel";
import MoodboardBackgroundPanel, {
  type MoodboardBackgroundSettings,
} from "./MoodboardBackgroundPanel";
import type { SavedPalette } from "@/lib/palette-storage";
import {
  downloadProjectImage,
  getProject,
  saveProject,
  uploadProjectImage,
} from "@/lib/projects";

type MoodboardWorkspaceProps = {
  templateId: string;
  projectId?: string;
};

type MoodboardLayerObject = ReturnType<
  FabricCanvas["getObjects"]
>[number];

type SerializedMoodboardObject = {
  type?: string;
  src?: string;
  data?: Record<string, unknown>;
  [key: string]: unknown;
};

type MoodboardDesignData = {
  [key: string]: unknown;
  objects?: SerializedMoodboardObject[];
  templateId: string;
  boardWidth: number;
  boardHeight: number;
  backgroundSettings?: MoodboardBackgroundSettings;
};

const BOARD_WIDTH = 900;
const BOARD_HEIGHT = 650;


function createMoodboardBackgroundSvg(
  settings: MoodboardBackgroundSettings,
  width: number,
  height: number
) {
  const base = /^#[0-9A-Fa-f]{6}$/.test(settings.baseColor)
    ? settings.baseColor
    : "#FFFEFA";

  const accent = /^#[0-9A-Fa-f]{6}$/.test(settings.accentColor)
    ? settings.accentColor
    : base;

  let background = `<rect width="100%" height="100%" fill="${base}"/>`;
  let definitions = "";

  if (settings.gradient !== "none") {
    if (settings.gradient === "radial") {
      definitions += `
        <radialGradient id="mainGradient" cx="70%" cy="25%" r="85%">
          <stop offset="0%" stop-color="${accent}"/>
          <stop offset="100%" stop-color="${base}"/>
        </radialGradient>
      `;
    } else {
      const direction = settings.gradientDirection;

      const coordinates =
        direction === "horizontal"
          ? 'x1="0%" y1="0%" x2="100%" y2="0%"'
          : direction === "vertical"
            ? 'x1="0%" y1="0%" x2="0%" y2="100%"'
            : 'x1="0%" y1="0%" x2="100%" y2="100%"';

      definitions += `
        <linearGradient id="mainGradient" ${coordinates}>
          <stop offset="0%" stop-color="${base}"/>
          <stop offset="100%" stop-color="${accent}"/>
        </linearGradient>
      `;
    }

    background = `<rect width="100%" height="100%" fill="url(#mainGradient)"/>`;
  }

  if (settings.effect === "dots") {
    definitions += `
      <pattern id="backgroundPattern" width="22" height="22" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.4" fill="${accent}" opacity="0.75"/>
      </pattern>
    `;

    background += `
      <rect width="100%" height="100%" fill="url(#backgroundPattern)"/>
    `;
  }

  if (settings.effect === "grid") {
    definitions += `
      <pattern id="backgroundPattern" width="28" height="28" patternUnits="userSpaceOnUse">
        <path d="M 28 0 L 0 0 0 28" fill="none" stroke="${accent}" stroke-width="1" opacity="0.65"/>
      </pattern>
    `;

    background += `
      <rect width="100%" height="100%" fill="url(#backgroundPattern)"/>
    `;
  }

  if (settings.effect === "stripes") {
    definitions += `
      <pattern id="backgroundPattern" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M 0 0 L 0 18" stroke="${accent}" stroke-width="2" opacity="0.45"/>
      </pattern>
    `;

    background += `
      <rect width="100%" height="100%" fill="url(#backgroundPattern)"/>
    `;
  }

  if (settings.effect === "paper") {
    definitions += `
      <filter id="paperTexture">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.8"
          numOctaves="3"
          seed="8"
        />
        <feColorMatrix type="saturate" values="0"/>
      </filter>
    `;

    background += `
      <rect
        width="100%"
        height="100%"
        filter="url(#paperTexture)"
        opacity="0.12"
        style="mix-blend-mode:multiply"
      />
    `;

    background += `
      <rect width="100%" height="100%" fill="${accent}" opacity="0.035"/>
    `;
  }

  if (settings.effect === "neon") {
    definitions += `
      <filter id="softGlow" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="28"/>
      </filter>
    `;

    background += `
      <ellipse
        cx="${width * 0.76}"
        cy="${height * 0.22}"
        rx="${width * 0.3}"
        ry="${height * 0.18}"
        fill="${accent}"
        opacity="0.48"
        filter="url(#softGlow)"
      />
      <path
        d="M ${width * 0.62} 0 Q ${width * 0.42} ${height * 0.4} ${width * 0.15} ${height}"
        stroke="${accent}"
        stroke-width="3"
        opacity="0.4"
        fill="none"
        filter="url(#softGlow)"
      />
      <path
        d="M ${width * 0.82} 0 Q ${width * 0.7} ${height * 0.45} ${width * 0.48} ${height}"
        stroke="${accent}"
        stroke-width="2"
        opacity="0.3"
        fill="none"
        filter="url(#softGlow)"
      />
    `;
  }

  if (settings.effect === "aurora") {
    definitions += `
      <linearGradient id="auroraGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.7"/>
        <stop offset="55%" stop-color="${base}" stop-opacity="0"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0.35"/>
      </linearGradient>
      <filter id="auroraBlur">
        <feGaussianBlur stdDeviation="35"/>
      </filter>
    `;

    background += `
      <path
        d="M 0 ${height * 0.4}
           Q ${width * 0.3} ${height * 0.05}
             ${width * 0.6} ${height * 0.45}
           T ${width} ${height * 0.2}
           L ${width} ${height}
           L 0 ${height} Z"
        fill="url(#auroraGradient)"
        filter="url(#auroraBlur)"
      />
    `;
  }

  if (settings.effect === "glitter") {
    definitions += `
      <pattern id="glitterPattern" width="47" height="47" patternUnits="userSpaceOnUse">
        <circle cx="5" cy="8" r="1.5" fill="${accent}"/>
        <circle cx="26" cy="16" r="1" fill="#FFFFFF"/>
        <circle cx="39" cy="37" r="1.8" fill="${accent}"/>
        <circle cx="15" cy="39" r="0.9" fill="#FFFFFF"/>
        <path d="M 32 3 L 33 7 L 37 8 L 33 9 L 32 13 L 31 9 L 27 8 L 31 7 Z" fill="${accent}"/>
      </pattern>
    `;

    background += `
      <rect width="100%" height="100%" fill="url(#glitterPattern)" opacity="0.85"/>
    `;
  }

  return `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="${width}"
      height="${height}"
      viewBox="0 0 ${width} ${height}"
    >
      <defs>${definitions}</defs>
      ${background}
    </svg>
  `;
}


export default function MoodboardWorkspace({
  templateId,
  projectId: requestedProjectId,
}: MoodboardWorkspaceProps) {
  const router = useRouter();


  const canvasElementRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<FabricCanvas | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const replaceImageInputRef = useRef<HTMLInputElement>(null);
  const replacementFrameIdRef = useRef<string | null>(null);

  const [activeSidebarTab, setActiveSidebarTab] = useState<
    "layers" | "palette" | "properties" | "background"
  >("properties");

  const [isReady, setIsReady] = useState(false);
  const [hasSelectedObject, setHasSelectedObject] = useState(false);
  const [boardName, setBoardName] = useState("Untitled Moodboard");
  const [currentTemplateId, setCurrentTemplateId] = useState(templateId);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(
  requestedProjectId ?? null
);

  const [isSaving, setIsSaving] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [isLoadingProject, setIsLoadingProject] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [selectedColor, setSelectedColor] = useState("#89947A");
  const [backgroundSettings, setBackgroundSettings] =
  useState<MoodboardBackgroundSettings | null>(null);

  const [selectedSwatch, setSelectedSwatch] = useState<{
    id: string;
    color: string;
  } | null>(null);

  const [canRemoveFramedImage, setCanRemoveFramedImage] =
    useState(false);

  const [isAdjustingCrop, setIsAdjustingCrop] = useState(false);

  const [selectedTextSettings, setSelectedTextSettings] = useState<{
    fontFamily: string;
    fontSize: number;
    fontWeight: string | number;
    fontStyle: string;
    fill: string;
    textAlign: string;
    charSpacing: number;
    opacity: number;
  } | null>(null);

  const [layers, setLayers] = useState<MoodboardLayerObject[]>([]);
  const [activeLayerObject, setActiveLayerObject] =
  useState<MoodboardLayerObject | null>(null);

  // Keep the React layer list synchronized with Fabric.
  // Reversed so the topmost canvas object appears first.
  const syncLayers = useCallback(() => {
    const canvas = fabricCanvasRef.current;

    if (!canvas) return;

    setLayers([...canvas.getObjects()].reverse());
  }, []);


  // --------------------------------------------------
  // UNDO AND REDO HISTORY
  // --------------------------------------------------

  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef(-1);
  const isRestoringHistoryRef = useRef(false);
  const historyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Save a snapshot of the current canvas.
  const recordHistorySnapshot = useCallback(() => {
    const canvas = fabricCanvasRef.current;

    if (!canvas || isRestoringHistoryRef.current) return;

    const snapshot = JSON.stringify(canvas.toObject(["data"]));
    const history = historyRef.current;
    const currentIndex = historyIndexRef.current;

    // Avoid storing duplicate snapshots.
    if (history[currentIndex] === snapshot) return;

    // Remove redo history when a new action is performed.
    const updatedHistory = history.slice(0, currentIndex + 1);

    updatedHistory.push(snapshot);

    // Keep the latest 50 states.
    if (updatedHistory.length > 50) {
      updatedHistory.shift();
    }

    historyRef.current = updatedHistory;
    historyIndexRef.current = updatedHistory.length - 1;

    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(false);
  }, []);

  // Debounce snapshots so continuous editing creates fewer history entries.
  const saveHistorySnapshot = useCallback(() => {
    if (isRestoringHistoryRef.current) return;

    if (historyTimerRef.current) {
      clearTimeout(historyTimerRef.current);
    }

    historyTimerRef.current = setTimeout(() => {
      recordHistorySnapshot();
    }, 300);
  }, [recordHistorySnapshot]);

  // Restore a particular history snapshot.
  const restoreHistorySnapshot = useCallback(
    async (index: number) => {
      const canvas = fabricCanvasRef.current;
      const snapshot = historyRef.current[index];

      if (!canvas || !snapshot) return;

      isRestoringHistoryRef.current = true;

      try {
        canvas.discardActiveObject();

        await canvas.loadFromJSON(JSON.parse(snapshot));

        canvas.requestRenderAll();

        historyIndexRef.current = index;

        syncLayers();

        setHasSelectedObject(false);
        setActiveLayerObject(null);
        setCanRemoveFramedImage(false);
        setSelectedSwatch(null);
        setSelectedTextSettings(null);
        setIsAdjustingCrop(false);

        setCanUndo(index > 0);
        setCanRedo(index < historyRef.current.length - 1);
      } catch (error) {
        console.error("Could not restore canvas history:", error);
      } finally {
        isRestoringHistoryRef.current = false;
      }
    },
    [syncLayers]
  );

  // Undo the most recent action.
  const handleUndo = useCallback(async () => {
    if (historyTimerRef.current) {
      clearTimeout(historyTimerRef.current);
      historyTimerRef.current = null;
    }

    // Capture any pending edit before moving backwards.
    recordHistorySnapshot();

    const previousIndex = historyIndexRef.current - 1;

    if (previousIndex < 0) return;

    await restoreHistorySnapshot(previousIndex);
  }, [recordHistorySnapshot, restoreHistorySnapshot]);

  // Redo the previously undone action.
  const handleRedo = useCallback(async () => {
    if (historyTimerRef.current) {
      clearTimeout(historyTimerRef.current);
      historyTimerRef.current = null;
    }

    const nextIndex = historyIndexRef.current + 1;

    if (nextIndex >= historyRef.current.length) return;

    await restoreHistorySnapshot(nextIndex);
  }, [restoreHistorySnapshot]);


  // --------------------------------------------------
  // IMAGE FRAME HANDLING
  // --------------------------------------------------


    const handleImageFrameDrop = useCallback(
    async (
        image: import("fabric").FabricImage,
        frame: import("fabric").Rect
    ) => {
        const fabric = await import("fabric");
        const canvas = fabricCanvasRef.current;

        if (!canvas) return;

        const frameWidth = frame.width!;
        const frameHeight = frame.height!;

        const imageWidth = image.width!;
        const imageHeight = image.height!;

        const frameLeft = frame.left ?? 0;
        const frameTop = frame.top ?? 0;

        const frameData = frame.get("data") as
        | { frameId?: string }
        | undefined;

        const frameId = frameData?.frameId;

        const previousImage = canvas.getObjects().find((object) => {
        if (object === image) return false;

        const data = object.get("data") as
            | { type?: string; frameId?: string }
            | undefined;

        return (
            data?.type === "framed-image" &&
            data.frameId === frameId
        );
        });

        if (previousImage) {
        canvas.remove(previousImage);
        }

        const scale = Math.max(
        frameWidth / imageWidth,
        frameHeight / imageHeight
        );

        const scaledWidth = imageWidth * scale;
        const scaledHeight = imageHeight * scale;

        image.set({
        left: frameLeft + (frameWidth - scaledWidth) / 2,
        top: frameTop + (frameHeight - scaledHeight) / 2,
        originX: "left",
        originY: "top",
        scaleX: scale,
        scaleY: scale,
        clipPath: new fabric.Rect({
            left: frameLeft,
            top: frameTop,
            originX: "left",
            originY: "top",
            width: frameWidth,
            height: frameHeight,
            absolutePositioned: true,
        }),
        });

        image.set("data", {
        type: "framed-image",
        frameId,
        });

        image.setCoords();

        canvas.setActiveObject(image);
        canvas.requestRenderAll();
        saveHistorySnapshot();
        syncLayers();
    },
    [syncLayers, saveHistorySnapshot]
    );


  const handleRemoveImageFromFrame = () => {
    const canvas = fabricCanvasRef.current;

    if (!canvas) return;

    const activeObject = canvas.getActiveObject();

    if (!activeObject) return;

    const data = activeObject.get("data") as
      | { type?: string }
      | undefined;

    if (data?.type !== "framed-image") return;

    canvas.remove(activeObject);
    canvas.discardActiveObject();
    canvas.requestRenderAll();

    setCanRemoveFramedImage(false);
    syncLayers();
  };

  const handleOpenReplaceImage = () => {
    const canvas = fabricCanvasRef.current;

    if (!canvas) return;

    const activeObject = canvas.getActiveObject();

    if (!activeObject) return;

    const data = activeObject.get("data") as
      | { type?: string; frameId?: string }
      | undefined;

    if (data?.type !== "framed-image" || !data.frameId) return;

    replacementFrameIdRef.current = data.frameId;

    replaceImageInputRef.current?.click();
  };

  const handleReplaceImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    const canvas = fabricCanvasRef.current;
    const frameId = replacementFrameIdRef.current;

    if (!file || !canvas || !frameId) return;

    try {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      ) {
        alert("Please choose a JPG, PNG, or WebP image.");
        return;
      }

      const fabric = await import("fabric");

      const frame = canvas.getObjects().find((object) => {
        const data = object.get("data") as
          | { type?: string; frameId?: string }
          | undefined;

        return (
          data?.type === "image-frame" &&
          data.frameId === frameId
        );
      });

      if (!(frame instanceof fabric.Rect)) {
        alert("Could not find the original image frame.");
        return;
      }

      const dataUrl = await new Promise<string>(
        (resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => {
            if (typeof reader.result === "string") {
              resolve(reader.result);
            } else {
              reject(new Error("Could not read image."));
            }
          };

          reader.onerror = () =>
            reject(new Error("Could not read image."));

          reader.readAsDataURL(file);
        }
      );

      const newImage = await fabric.FabricImage.fromURL(dataUrl);

      newImage.set({
        originX: "left",
        originY: "top",
        selectable: true,
        evented: true,
      });

      canvas.add(newImage);

      await handleImageFrameDrop(newImage, frame);
    } catch (error) {
      console.error("Could not replace moodboard image:", error);
      alert("Something went wrong while replacing the image.");
    } finally {
      replacementFrameIdRef.current = null;
      event.target.value = "";
    }
  };

  // --------------------------------------------------
  // IMAGE CROP ADJUSTMENT
  // --------------------------------------------------

  const getSelectedFrameImage = () => {
    const canvas = fabricCanvasRef.current;
    const activeObject = canvas?.getActiveObject();

    if (!canvas || !activeObject) return null;

    const imageData = activeObject.get("data") as
      | { type?: string; frameId?: string }
      | undefined;

    if (
      imageData?.type !== "framed-image" ||
      !imageData.frameId
    ) {
      return null;
    }

    const frame = canvas.getObjects().find((object) => {
      const data = object.get("data") as
        | { type?: string; frameId?: string }
        | undefined;

      return (
        data?.type === "image-frame" &&
        data.frameId === imageData.frameId
      );
    });

    if (!frame) return null;

    return {
      canvas,
      image: activeObject as import("fabric").FabricImage,
      frame,
    };
  };

  const handleStartCropAdjustment = () => {
    if (!getSelectedFrameImage()) return;

    setIsAdjustingCrop(true);
  };

  const handleMoveCrop = (dx: number, dy: number) => {
    const selected = getSelectedFrameImage();

    if (!selected) return;

    const { canvas, image, frame } = selected;

    const scaleX = image.scaleX ?? 1;
    const scaleY = image.scaleY ?? 1;

    const frameLeft = frame.left ?? 0;
    const frameTop = frame.top ?? 0;

    const minLeft =
      frameLeft + frame.width! - image.width! * scaleX;

    const minTop =
      frameTop + frame.height! - image.height! * scaleY;

    const newLeft = Math.min(
      frameLeft,
      Math.max(minLeft, (image.left ?? 0) + dx)
    );

    const newTop = Math.min(
      frameTop,
      Math.max(minTop, (image.top ?? 0) + dy)
    );

    image.set({
      left: newLeft,
      top: newTop,
    });

    image.setCoords();
    canvas.requestRenderAll();
    saveHistorySnapshot();
  };

  const handleZoomCrop = (direction: "in" | "out") => {
    const selected = getSelectedFrameImage();

    if (!selected) return;

    const { canvas, image, frame } = selected;

    const frameWidth = frame.width!;
    const frameHeight = frame.height!;

    const imageWidth = image.width!;
    const imageHeight = image.height!;

    const currentScale = image.scaleX ?? 1;

    const minimumScale = Math.max(
      frameWidth / imageWidth,
      frameHeight / imageHeight
    );

    const maximumScale = minimumScale * 3;

    const factor = direction === "in" ? 1.1 : 1 / 1.1;

    const newScale = Math.min(
      maximumScale,
      Math.max(minimumScale, currentScale * factor)
    );

    const frameCenterX =
      (frame.left ?? 0) + frameWidth / 2;

    const frameCenterY =
      (frame.top ?? 0) + frameHeight / 2;

    let newLeft =
      frameCenterX -
      (frameCenterX - (image.left ?? 0)) *
        (newScale / currentScale);

    let newTop =
      frameCenterY -
      (frameCenterY - (image.top ?? 0)) *
        (newScale / currentScale);

    newLeft = Math.min(
      frame.left ?? 0,
      Math.max(
        (frame.left ?? 0) + frameWidth - imageWidth * newScale,
        newLeft
      )
    );

    newTop = Math.min(
      frame.top ?? 0,
      Math.max(
        (frame.top ?? 0) + frameHeight - imageHeight * newScale,
        newTop
      )
    );

    image.set({
      left: newLeft,
      top: newTop,
      scaleX: newScale,
      scaleY: newScale,
    });

    image.setCoords();
    canvas.requestRenderAll();
    saveHistorySnapshot();
  };

// --------------------------------------------------
// BACKGROUND STUDIO
// --------------------------------------------------

const handleApplyBackground = async (
  settings: MoodboardBackgroundSettings
) => {
  const canvas = fabricCanvasRef.current;

  if (!canvas) return;

  try {
    const svg = createMoodboardBackgroundSvg(
      settings,
      canvas.getWidth(),
      canvas.getHeight()
    );

    const svgDataUrl =
      `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

    const fabric = await import("fabric");

    const backgroundImage = await fabric.FabricImage.fromURL(
      svgDataUrl
    );

    const width = canvas.getWidth();
    const height = canvas.getHeight();

    backgroundImage.set({
      left: 0,
      top: 0,
      originX: "left",
      originY: "top",
      scaleX: width / backgroundImage.width!,
      scaleY: height / backgroundImage.height!,
      selectable: false,
      evented: false,
    });

    canvas.backgroundImage = backgroundImage;

    setBackgroundSettings(settings);

    canvas.requestRenderAll();

    // Record the background change for undo/redo.
    saveHistorySnapshot();

    setSaveMessage("Background applied!");
  } catch (error) {
    console.error("Could not apply moodboard background:", error);
    setSaveMessage("Could not apply this background. Please try again.");
  }
};

  // --------------------------------------------------
  // TYPOGRAPHY
  // --------------------------------------------------

  const updateSelectedText = (
    property: string,
    value: string | number
  ) => {
    const canvas = fabricCanvasRef.current;
    const activeObject = canvas?.getActiveObject();

    if (!canvas || !activeObject) return;

    activeObject.set(property, value);
    activeObject.setCoords();
    canvas.requestRenderAll();
    saveHistorySnapshot();

    setSelectedTextSettings((previous) =>
      previous ? { ...previous, [property]: value } : previous
    );
  };

  const handleToggleBold = () => {
    const current = selectedTextSettings?.fontWeight;

    const isBold =
      current === "bold" ||
      (typeof current === "number" && current >= 600);

    updateSelectedText("fontWeight", isBold ? "normal" : "bold");
  };

  const handleToggleItalic = () => {
    const current = selectedTextSettings?.fontStyle;

    updateSelectedText(
      "fontStyle",
      current === "italic" ? "normal" : "italic"
    );
  };

  // --------------------------------------------------
  // ADD IMAGES
  // --------------------------------------------------

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files ?? []);
    const canvas = fabricCanvasRef.current;

    if (!canvas || files.length === 0) return;

    try {
      const fabric = await import("fabric");

      for (const file of files) {
        if (
          !["image/jpeg", "image/png", "image/webp"].includes(file.type)
        ) {
          continue;
        }

        const dataUrl = await new Promise<string>(
          (resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => {
              if (typeof reader.result === "string") {
                resolve(reader.result);
              } else {
                reject(new Error("Could not read image."));
              }
            };

            reader.onerror = () =>
              reject(new Error("Could not read image."));

            reader.readAsDataURL(file);
          }
        );

        const image = await fabric.FabricImage.fromURL(dataUrl);

        const maxWidth = 400;
        const maxHeight = 400;

        const scale = Math.min(
          1,
          maxWidth / image.width!,
          maxHeight / image.height!
        );

        image.set({
          originX: "left",
          originY: "top",
          left: Math.max(
            0,
            (canvas.getWidth() - image.width! * scale) / 2
          ),
          top: Math.max(
            0,
            (canvas.getHeight() - image.height! * scale) / 2
          ),
          scaleX: scale,
          scaleY: scale,
          selectable: true,
          evented: true,
        });

        canvas.add(image);
        canvas.setActiveObject(image);
      }

      canvas.requestRenderAll();
      syncLayers();
    } catch (error) {
      console.error("Could not upload moodboard images:", error);
    } finally {
      event.target.value = "";
    }
  };

  // --------------------------------------------------
  // ADD TEXT
  // --------------------------------------------------

  const handleAddText = (type: "heading" | "subtitle" | "note") => {
    const canvas = fabricCanvasRef.current;

    if (!canvas) return;

    import("fabric").then((fabric) => {
      const settings = {
        heading: {
          text: "Your Heading",
          fontSize: 42,
          fontFamily: "Cormorant Garamond",
          fontWeight: "bold",
        },
        subtitle: {
          text: "Your Subtitle",
          fontSize: 25,
          fontFamily: "DM Sans",
          fontWeight: "medium",
        },
        note: {
          text: "Add your inspiration notes here...",
          fontSize: 17,
          fontFamily: "DM Sans",
          fontWeight: "normal",
        },
      };

      const selected = settings[type];

      const text = new fabric.Textbox(selected.text, {
        left: 55,
        top: 55,
        width: 450,
        originX: "left",
        originY: "top",
        fontSize: selected.fontSize,
        fontFamily: selected.fontFamily,
        fontWeight: selected.fontWeight,
        fill: "#514B42",
        editable: true,
        selectable: true,
      });

      canvas.add(text);
      canvas.setActiveObject(text);
      canvas.requestRenderAll();
      syncLayers();
    });
  };

  // --------------------------------------------------
  // CUSTOM COLOUR SWATCHES
  // --------------------------------------------------

  const handleAddColorSwatch = async () => {
    const canvas = fabricCanvasRef.current;

    if (!canvas) return;

    const fabric = await import("fabric");

    const color = selectedColor.toUpperCase();
    const swatchId = crypto.randomUUID();

    const circle = new fabric.Circle({
      left: 55,
      top: 150,
      originX: "left",
      originY: "top",
      radius: 24,
      fill: color,
      stroke: "#FFFFFF",
      strokeWidth: 2,
      selectable: true,
    });

    circle.set("data", {
      type: "custom-swatch",
      swatchId,
    });

    const hexLabel = new fabric.Textbox(color, {
      left: 115,
      top: 162,
      originX: "left",
      originY: "top",
      width: 130,
      fontSize: 16,
      fontFamily: "DM Sans",
      fill: "#514B42",
      editable: true,
      selectable: true,
    });

    hexLabel.set("data", {
      type: "custom-swatch-label",
      swatchId,
    });

    canvas.add(circle);
    canvas.add(hexLabel);

    canvas.setActiveObject(circle);

    setSelectedSwatch({
      id: swatchId,
      color,
    });

    canvas.requestRenderAll();
    syncLayers();
  };

  const handleUpdateSwatchColor = async (newColor: string) => {
    const canvas = fabricCanvasRef.current;

    if (!canvas || !selectedSwatch) return;

    const fabric = await import("fabric");
    const normalizedColor = newColor.toUpperCase();

    canvas.getObjects().forEach((object) => {
      const data = object.get("data") as
        | { swatchId?: string }
        | undefined;

      if (data?.swatchId !== selectedSwatch.id) return;

      if (object instanceof fabric.Circle) {
        object.set("fill", normalizedColor);
      }

      if (object instanceof fabric.Textbox) {
        object.set("text", normalizedColor);
      }

      object.setCoords();
    });

    setSelectedSwatch({
      ...selectedSwatch,
      color: normalizedColor,
    });

    canvas.requestRenderAll();
    saveHistorySnapshot();
  };

  const handleDeleteSwatch = async () => {
    const canvas = fabricCanvasRef.current;

    if (!canvas || !selectedSwatch) return;

    const matchingObjects = canvas.getObjects().filter((object) => {
      const data = object.get("data") as
        | { swatchId?: string }
        | undefined;

      return data?.swatchId === selectedSwatch.id;
    });

    matchingObjects.forEach((object) => {
      canvas.remove(object);
    });

    canvas.discardActiveObject();
    canvas.requestRenderAll();

    setSelectedSwatch(null);
    syncLayers();
  };

  // --------------------------------------------------
  // LAYER ORDERING
  // --------------------------------------------------

  const handleBringToFront = () => {
    const canvas = fabricCanvasRef.current;
    const activeObject = canvas?.getActiveObject();

    if (!canvas || !activeObject) return;

    canvas.bringObjectToFront(activeObject);
    canvas.requestRenderAll();
    syncLayers();
    saveHistorySnapshot();
  };

  const handleBringForward = () => {
    const canvas = fabricCanvasRef.current;
    const activeObject = canvas?.getActiveObject();

    if (!canvas || !activeObject) return;

    canvas.bringObjectForward(activeObject);
    canvas.requestRenderAll();
    syncLayers();
    saveHistorySnapshot();
  };

  const handleSendBackward = () => {
    const canvas = fabricCanvasRef.current;
    const activeObject = canvas?.getActiveObject();

    if (!canvas || !activeObject) return;

    canvas.sendObjectBackwards(activeObject);
    canvas.requestRenderAll();
    syncLayers();
    saveHistorySnapshot();
  };

  const handleSendToBack = () => {
    const canvas = fabricCanvasRef.current;
    const activeObject = canvas?.getActiveObject();

    if (!canvas || !activeObject) return;

    canvas.sendObjectToBack(activeObject);
    canvas.requestRenderAll();
    syncLayers();
    saveHistorySnapshot();
  };

  // --------------------------------------------------
  // LAYER SELECTION, VISIBILITY AND DELETION
  // --------------------------------------------------

  const handleSelectLayer = (object: MoodboardLayerObject) => {
    const canvas = fabricCanvasRef.current;

    if (!canvas || object.selectable === false) return;

    canvas.setActiveObject(object);
    canvas.requestRenderAll();
  };

  const handleToggleLayerVisibility = (
    object: MoodboardLayerObject
  ) => {
    const canvas = fabricCanvasRef.current;

    if (!canvas) return;

    const isVisible = object.visible !== false;

    if (
      !isVisible &&
      canvas.getActiveObject() === object
    ) {
      canvas.discardActiveObject();
    }

    object.set("visible", !isVisible);
    saveHistorySnapshot();

    canvas.requestRenderAll();
    syncLayers();
  };

  const handleDeleteLayer = (object: MoodboardLayerObject) => {
    const canvas = fabricCanvasRef.current;

    if (!canvas) return;

    if (canvas.getActiveObject() === object) {
      canvas.discardActiveObject();
    }

    canvas.remove(object);
    canvas.requestRenderAll();

    syncLayers();
  };

  const getMoodboardLayerName = (
    object: MoodboardLayerObject,
    index: number
  ) => {
    const data = object.get("data") as
      | { type?: string }
      | undefined;

    if (data?.type === "image-frame") {
      return `Image Frame ${index + 1}`;
    }

    if (data?.type === "framed-image") {
      return `Framed Image ${index + 1}`;
    }

    if (data?.type === "custom-swatch") {
      return `Color Swatch ${index + 1}`;
    }

    if (data?.type === "custom-swatch-label") {
      return `Swatch Label ${index + 1}`;
    }

    if (data?.type === "palette-swatch") {
      return `Palette Color ${index + 1}`;
    }

    if (data?.type === "palette-label") {
      return `Palette Label ${index + 1}`;
    }

    if (object.type === "textbox" || object.type === "text") {
      const text = (
        object as unknown as { text?: string }
      ).text?.trim();

      return text
        ? text.slice(0, 24)
        : `Text ${index + 1}`;
    }

    if (object.type === "image") {
      return `Image ${index + 1}`;
    }

    if (object.type === "circle") {
      return `Circle ${index + 1}`;
    }

    if (object.type === "rect") {
      return `Rectangle ${index + 1}`;
    }

    return `Element ${index + 1}`;
  };

  // --------------------------------------------------
  // IMPORT PALETTE
  // --------------------------------------------------

  const handleImportPalette = async (palette: SavedPalette) => {
    const canvas = fabricCanvasRef.current;

    if (!canvas || palette.colors.length === 0) return;

    const fabric = await import("fabric");

    const startX = 55;
    const startY = 230;

    const circleRadius = 24;
    const columnGap = 175;
    const rowGap = 85;

    palette.colors.forEach((color, index) => {
      const column = index % 4;
      const row = Math.floor(index / 4);

      const left = startX + column * columnGap;
      const top = startY + row * rowGap;

      const normalizedColor = color.toUpperCase();

      const circle = new fabric.Circle({
        left,
        top,
        originX: "left",
        originY: "top",
        radius: circleRadius,
        fill: normalizedColor,
        stroke: "#FFFFFF",
        strokeWidth: 2,
        selectable: true,
        evented: true,
        data: {
          type: "palette-swatch",
          paletteId: palette.id,
          color: normalizedColor,
        },
      });

      const hexLabel = new fabric.Textbox(normalizedColor, {
        left: left + 60,
        top: top + 12,
        originX: "left",
        originY: "top",
        width: 105,
        fontSize: 13,
        fontFamily: "DM Sans",
        fill: "#514B42",
        editable: true,
        selectable: true,
        data: {
          type: "palette-label",
          paletteId: palette.id,
          color: normalizedColor,
        },
      });

      canvas.add(circle, hexLabel);
    });

    canvas.requestRenderAll();
    syncLayers();
  };

  // --------------------------------------------------
  // SAVE MOODBOARD
  // --------------------------------------------------

  const handleSave = async () => {
    const canvas = fabricCanvasRef.current;

    if (!canvas || !isReady || isSaving) return;

    setIsSaving(true);
    setSaveMessage("");

    try {
      let projectId = currentProjectId;

      // Create the project record if this is a new moodboard.
      if (!projectId) {
        const newProject = await saveProject({
          name: boardName,
          projectType: "moodboard",
          designData: {
          templateId: currentTemplateId,
          boardWidth: canvas.getWidth(),
          boardHeight: canvas.getHeight(),
          },
        });

        projectId = newProject.id;
        setCurrentProjectId(projectId);
      }

      // Serialize the complete Fabric canvas, including custom metadata.
      const canvasData = JSON.parse(
        JSON.stringify(canvas.toObject(["data"]))
      ) as MoodboardDesignData;

      canvasData.templateId = currentTemplateId;
      canvasData.boardWidth = canvas.getWidth();
      canvasData.boardHeight = canvas.getHeight();
      if (backgroundSettings) {
        canvasData.backgroundSettings = backgroundSettings;
      }

      if (!canvasData.objects) {
        throw new Error("Could not serialize the moodboard.");
      }

      const liveObjects = canvas.getObjects();

      // Upload image files to Supabase Storage.
      // Store their paths instead of large base64 data URLs.
      for (let index = 0; index < canvasData.objects.length; index++) {
        const objectData = canvasData.objects[index];

        if (objectData.type !== "image") continue;

        const existingPath = objectData.data?.storagePath;

        // Reuse images that were already uploaded previously.
        if (typeof existingPath === "string") {
          delete objectData.src;
          continue;
        }

        const imageSource = objectData.src;

        if (
          typeof imageSource !== "string" ||
          !imageSource.startsWith("data:image/")
        ) {
          continue;
        }

        const storagePath = await uploadProjectImage(
          projectId,
          imageSource
        );

        // Preserve existing frame metadata and add the Storage path.
        objectData.data = {
          ...(objectData.data ?? {}),
          storagePath,
        };

        // Remove the embedded image data from the database JSON.
        delete objectData.src;

        // Also update the live Fabric object.
        // This prevents unnecessary reuploads if a later upload fails.
        const liveObject = liveObjects[index];

        if (liveObject) {
          const existingData = liveObject.get("data") as
            | Record<string, unknown>
            | undefined;

          liveObject.set("data", {
            ...(existingData ?? {}),
            storagePath,
          });
        }
      }

      // Save the complete moodboard JSON.
      await saveProject({
        id: projectId,
        name: boardName,
        projectType: "moodboard",
        designData: canvasData as unknown as Record<string, unknown>,
      });

      setSaveMessage("Moodboard saved successfully!");
    } catch (error) {
      console.error("Could not save moodboard:", error);

      setSaveMessage(
        error instanceof Error
          ? error.message
          : "Could not save your moodboard. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };


// Export the current moodboard as PNG, JPEG or PDF.
async function handleExport(format: "png" | "jpeg" | "pdf") {
  const canvas = fabricCanvasRef.current;

  if (!canvas) {
    setSaveMessage("Moodboard is not ready yet.");
    return;
  }

  const filename =
    boardName
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 60) || "untitled-moodboard";

  try {
    setSaveMessage("");

    // Render the latest moodboard before exporting.
    canvas.discardActiveObject();
    canvas.renderAll();

    const width = canvas.getWidth();
    const height = canvas.getHeight();

    // Generate a high-resolution image of the complete board.
    const imageData = canvas.toDataURL({
      format: format === "jpeg" ? "jpeg" : "png",
      quality: 0.95,
      multiplier: 2,
    });

    if (format === "pdf") {
      const { jsPDF } = await import("jspdf");

      const pdf = new jsPDF({
        orientation: width >= height ? "landscape" : "portrait",
        unit: "px",
        format: [width, height],
      });

      pdf.addImage(
        imageData,
        "PNG",
        0,
        0,
        width,
        height
      );

      pdf.save(`${filename}.pdf`);
    } else {
      const link = document.createElement("a");

      link.href = imageData;
      link.download = `${filename}.${format === "jpeg" ? "jpg" : "png"}`;

      document.body.appendChild(link);
      link.click();
      link.remove();
    }

    setSaveMessage(
      `${format.toUpperCase()} export completed successfully!`
    );

    setIsExportMenuOpen(false);
  } catch (error) {
    console.error("Moodboard export error:", error);

    setSaveMessage(
      error instanceof Error
        ? error.message
        : "Something went wrong while exporting."
    );
  }
}


  // --------------------------------------------------
  // CANVAS INITIALIZATION
  // --------------------------------------------------

  useEffect(() => {
    let isCancelled = false;
    let canvasInstance: FabricCanvas | null = null;

    const initializeCanvas = async () => {
      const fabric = await import("fabric");

      if (isCancelled || !canvasElementRef.current) return;
      historyRef.current = [];
      historyIndexRef.current = -1;

      setCanUndo(false);
      setCanRedo(false);

      const selectedTemplate: MoodboardTemplate | undefined =
        moodboardTemplates.find(
          (template) => template.id === templateId
        );

      const backgroundColor =
        selectedTemplate?.backgroundColor ?? "#FFFEFA";

      const width = selectedTemplate?.width ?? BOARD_WIDTH;
      const height = selectedTemplate?.height ?? BOARD_HEIGHT;

      canvasInstance = new fabric.Canvas(canvasElementRef.current, {
        width,
        height,
        backgroundColor,
        preserveObjectStacking: true,
        selection: true,
        uniformScaling: false,
      });

      fabricCanvasRef.current = canvasInstance;

      // --------------------------------------------------
      // SELECTION HANDLING
      // --------------------------------------------------

      const updateSelectedImage = () => {
        const activeObject = canvasInstance?.getActiveObject();

        setHasSelectedObject(Boolean(activeObject));
        setActiveLayerObject(activeObject ?? null);

        const data = activeObject?.get("data") as
          | { type?: string; swatchId?: string }
          | undefined;

        const isFramedImage = data?.type === "framed-image";

        setCanRemoveFramedImage(isFramedImage);

        const isCustomSwatch = data?.type === "custom-swatch";

        if (isCustomSwatch && data?.swatchId) {
          const color =
            typeof activeObject?.get("fill") === "string"
              ? (activeObject.get("fill") as string)
              : "#89947A";

          setSelectedSwatch({
            id: data.swatchId,
            color,
          });
        } else {
          setSelectedSwatch(null);
        }

        if (!isFramedImage) {
          setIsAdjustingCrop(false);
        }

        if (activeObject instanceof fabric.Textbox) {
          setSelectedTextSettings({
            fontFamily: activeObject.fontFamily ?? "DM Sans",
            fontSize: activeObject.fontSize ?? 20,
            fontWeight: activeObject.fontWeight ?? "normal",
            fontStyle: activeObject.fontStyle ?? "normal",
            fill:
              typeof activeObject.fill === "string"
                ? activeObject.fill
                : "#514B42",
            textAlign: activeObject.textAlign ?? "left",
            charSpacing: activeObject.charSpacing ?? 0,
            opacity: activeObject.opacity ?? 1,
          });
        } else {
          setSelectedTextSettings(null);
        }
      };

      canvasInstance.on(
        "selection:created",
        updateSelectedImage
      );

      canvasInstance.on(
        "selection:updated",
        updateSelectedImage
      );

      canvasInstance.on(
        "selection:cleared",
        updateSelectedImage
      );

      // Synchronize the sidebar whenever the canvas changes.
      canvasInstance.on("object:added", syncLayers);
      canvasInstance.on("object:removed", syncLayers);
      canvasInstance.on("object:modified", syncLayers);

      // --------------------------------------------------
      // LOAD TEMPLATE ELEMENTS
      // --------------------------------------------------

      if (selectedTemplate && !requestedProjectId) {
        selectedTemplate.elements.forEach((element, index) => {
          if (element.type === "text") {
            const text = new fabric.Textbox(element.text, {
              left: element.x,
              top: element.y,
              originX: "left",
              originY: "top",
              width: 790,
              fontSize: element.fontSize,
              fontFamily: element.fontFamily,
              fontWeight: element.fontWeight ?? "normal",
              fill: element.fill,
              selectable: true,
              editable: true,
              splitByGrapheme: false,
            });

            canvasInstance?.add(text);
          }

          if (element.type === "image-frame") {
            const frame = new fabric.Rect({
              left: element.x,
              top: element.y,
              originX: "left",
              originY: "top",
              width: element.width,
              height: element.height,
              fill: element.placeholderColor,
              stroke: "#FFFEFA",
              strokeWidth: 3,
              selectable: false,
              evented: false,
            });

            frame.set("data", {
              type: "image-frame",
              frameId: `${templateId}-frame-${index}`,
            });

            canvasInstance?.add(frame);
          }

          if (element.type === "rectangle") {
            const rectangle = new fabric.Rect({
              left: element.x,
              top: element.y,
              originX: "left",
              originY: "top",
              width: element.width,
              height: element.height,
              fill: element.fill,
              selectable: true,
            });

            canvasInstance?.add(rectangle);
          }

          if (element.type === "circle") {
            const circle = new fabric.Circle({
              left: element.x,
              top: element.y,
              originX: "left",
              originY: "top",
              radius: element.radius,
              fill: element.fill,
              selectable: true,
            });

            canvasInstance?.add(circle);
          }
        });
      }
      // --------------------------------------------------
      // LOAD EXISTING MOODBOARD
      // --------------------------------------------------

      if (requestedProjectId) {
        setIsLoadingProject(true);
        setSaveMessage("");

        try {
          // Retrieve the saved project from Supabase.
            const project = await getProject(requestedProjectId);

            // The component may have unmounted while the request was running.
            if (isCancelled) return;

            if (!project) {
            throw new Error("Could not find this moodboard.");
            }

          const savedDesignData =
            project.design_data as unknown as MoodboardDesignData;

          if (
            !savedDesignData ||
            !Array.isArray(savedDesignData.objects)
          ) {
            throw new Error(
              "This moodboard does not contain valid saved design data."
            );
          }

          // Work on a copy so we don't modify the retrieved project data.
          const designToLoad = JSON.parse(
            JSON.stringify(savedDesignData)
          ) as MoodboardDesignData;

          // Restore images from Supabase Storage.
            for (const objectData of designToLoad.objects ?? []) {
            // Stop if this canvas has been disposed.
            if (isCancelled) return;

            if (objectData.type !== "image") continue;

            const storagePath = objectData.data?.storagePath;

            if (typeof storagePath === "string") {
                objectData.src =
                await downloadProjectImage(storagePath);

                // The component could have unmounted during the download.
                if (isCancelled) return;
            }
            }

          // Restore the original canvas dimensions.
          const savedWidth =
            typeof designToLoad.boardWidth === "number"
              ? designToLoad.boardWidth
              : BOARD_WIDTH;

          const savedHeight =
            typeof designToLoad.boardHeight === "number"
              ? designToLoad.boardHeight
              : BOARD_HEIGHT;

            if (isCancelled) return;

          canvasInstance.setDimensions({
            width: savedWidth,
            height: savedHeight,
          });

          // Fabric restores the saved objects and their properties.
            await canvasInstance.loadFromJSON(designToLoad);

            if (isCancelled) return;

            canvasInstance.requestRenderAll();

          // Restore the project's information.
          setBoardName(project.name);
          setCurrentProjectId(project.id);

          setCurrentTemplateId(
            typeof designToLoad.templateId === "string"
              ? designToLoad.templateId
              : templateId
          );

          setBackgroundSettings(
            designToLoad.backgroundSettings ?? null
          );

        } finally {
          if (!isCancelled) {
            setIsLoadingProject(false);
          }
        }
      }
      // --------------------------------------------------
      // HISTORY EVENT LISTENERS
      // --------------------------------------------------

      canvasInstance.on("object:added", saveHistorySnapshot);
      canvasInstance.on("object:removed", saveHistorySnapshot);
      canvasInstance.on("object:modified", saveHistorySnapshot);
      canvasInstance.on("text:changed", saveHistorySnapshot);

      // Store the initial template as the first history state.
      recordHistorySnapshot();

      // --------------------------------------------------
      // IMAGE FRAME HOVER AND DROP
      // --------------------------------------------------

      const canvas = canvasInstance;

      let hoveredFrame: import("fabric").Rect | null = null;

      const restoreFrameHighlight = () => {
        if (!hoveredFrame) return;

        hoveredFrame.set({
          stroke: "#FFFEFA",
          strokeWidth: 3,
        });

        hoveredFrame = null;
        canvas.requestRenderAll();
      };

      canvas.on("mouse:move", () => {
        const activeObject = canvas.getActiveObject();

        if (!(activeObject instanceof fabric.FabricImage)) {
          restoreFrameHighlight();
          return;
        }

        const imageCenter = activeObject.getCenterPoint();

        const targetFrame = canvas.getObjects().find((object) => {
          const data = object.get("data") as
            | { type?: string }
            | undefined;

          if (data?.type !== "image-frame") return false;

          const bounds = object.getBoundingRect();

          return (
            imageCenter.x >= bounds.left &&
            imageCenter.x <= bounds.left + bounds.width &&
            imageCenter.y >= bounds.top &&
            imageCenter.y <= bounds.top + bounds.height
          );
        });

        if (hoveredFrame !== targetFrame) {
          restoreFrameHighlight();

          if (targetFrame instanceof fabric.Rect) {
            hoveredFrame = targetFrame;

            hoveredFrame.set({
              stroke: "#89947A",
              strokeWidth: 5,
            });
          }
        }

        canvas.requestRenderAll();
      });

      canvas.on("mouse:up", () => {
        const activeObject = canvas.getActiveObject();

        if (activeObject instanceof fabric.FabricImage) {
          const imageCenter = activeObject.getCenterPoint();

          const targetFrame = canvas.getObjects().find((object) => {
            const data = object.get("data") as
              | { type?: string }
              | undefined;

            if (data?.type !== "image-frame") return false;

            const bounds = object.getBoundingRect();

            return (
              imageCenter.x >= bounds.left &&
              imageCenter.x <= bounds.left + bounds.width &&
              imageCenter.y >= bounds.top &&
              imageCenter.y <= bounds.top + bounds.height
            );
          });

          if (targetFrame instanceof fabric.Rect) {
            restoreFrameHighlight();
            void handleImageFrameDrop(activeObject, targetFrame);
            return;
          }
        }

        restoreFrameHighlight();
      });

      canvasInstance.renderAll();
      syncLayers();

      if (!isCancelled) {
        if (!requestedProjectId) {
          setBoardName(
            selectedTemplate
              ? `${selectedTemplate.name} Moodboard`
              : "Untitled Moodboard"
          );
        }

        setIsReady(true);
      }
    };

    initializeCanvas().catch((error) => {
    // Ignore errors from an initialization that has already been cancelled.
    if (isCancelled) return;

    console.error(
        "Could not initialize moodboard canvas:",
        error
    );

    setSaveMessage(
        error instanceof Error
        ? error.message
        : "Could not load your moodboard."
    );

    setIsLoadingProject(false);
    });

    return () => {
      isCancelled = true;

      if (historyTimerRef.current) {
        clearTimeout(historyTimerRef.current);
        historyTimerRef.current = null;
      }

      fabricCanvasRef.current = null;

      if (canvasInstance) {
        canvasInstance.dispose();
      }
    };
    }, [
    templateId,
    requestedProjectId,
    syncLayers,
    handleImageFrameDrop,
    recordHistorySnapshot,
    saveHistorySnapshot,
    ]);

  // --------------------------------------------------
  // WORKSPACE UI
  // --------------------------------------------------

  return (
    <div className="fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-[#F7F5F0]">

      {/* Editor header */}
      <header className="sticky top-0 z-30 shrink-0 border-b border-[#EAE5DC] bg-[#FFFEFA]/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-3 px-3 py-3 sm:gap-4 sm:px-8 sm:py-4">

          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => router.push("/atelier/moodboards")}
              aria-label="Back to moodboards"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAE5DC] text-[#77766C] transition hover:bg-[#F3F0E9]"
            >
              <ArrowLeft size={18} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <LayoutGrid
                  size={15}
                  className="text-[#89947A]"
                />

                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#999184]">
                  Moodboard Creator
                </span>
              </div>

            <h1 className="mt-1 max-w-[180px] truncate font-serif text-lg text-[#403B35] sm:max-w-none sm:text-xl">
              {boardName}
            </h1>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-3">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />

            <input
              ref={replaceImageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleReplaceImageUpload}
              className="hidden"
            />

            {/* Undo and Redo */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={!canUndo}
                title="Undo"
                aria-label="Undo"
                className="rounded-xl border border-[#EAE5DC] bg-[#FFFEFA] p-2.5 text-[#625B51] transition hover:bg-[#F0EEE7] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Undo2 size={17} />
              </button>

              <button
                type="button"
                onClick={handleRedo}
                disabled={!canRedo}
                title="Redo"
                aria-label="Redo"
                className="rounded-xl border border-[#EAE5DC] bg-[#FFFEFA] p-2.5 text-[#625B51] transition hover:bg-[#F0EEE7] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Redo2 size={17} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#89947A] px-3 py-2.5 text-[11px] font-medium text-white transition hover:bg-[#758167] sm:px-4 sm:text-xs"
            >
              <ImagePlus size={16} />
              Add images
            </button>


            <div className="flex items-center gap-2">
            {/* Export dropdown */}
            <div className="relative">
                <button
                type="button"
                onClick={() => setIsExportMenuOpen((open) => !open)}
                disabled={!isReady || isLoadingProject}
                aria-haspopup="menu"
                aria-expanded={isExportMenuOpen}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#DCDCCF] bg-[#FFFEFA] px-3 py-2.5 text-[11px] font-semibold text-[#657257] transition hover:bg-[#E8ECDF] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-xs"
                >
                <Download size={15} />
                Export
                </button>

                {isExportMenuOpen && (
                <div
                    role="menu"
                    className="absolute right-0 top-full z-30 mt-2 w-44 overflow-hidden rounded-xl border border-[#E8E5DC] bg-[#FFFEFA] p-1 shadow-lg"
                >
                    <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleExport("png")}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-[#55564D] transition hover:bg-[#E8ECDF]"
                    >
                    <FileImage size={16} className="text-[#89947A]" />
                    Export as PNG
                    </button>

                    <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleExport("jpeg")}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-[#55564D] transition hover:bg-[#E8ECDF]"
                    >
                    <FileImage size={16} className="text-[#89947A]" />
                    Export as JPEG
                    </button>

                    <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleExport("pdf")}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-[#55564D] transition hover:bg-[#E8ECDF]"
                    >
                    <FileText size={16} className="text-[#89947A]" />
                    Export as PDF
                    </button>
                </div>
                )}
            </div>

            {/* Save button */}
            <button
                type="button"
                onClick={handleSave}
                disabled={!isReady || isSaving || isLoadingProject}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#403B35] px-3 py-2.5 text-[11px] font-medium text-white transition hover:bg-[#514B42] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-xs"
            >
                <Save size={16} />
                {isSaving ? "Saving..." : "Save moodboard"}
            </button>
            </div>


            {canRemoveFramedImage && (
              <button
                type="button"
                onClick={handleOpenReplaceImage}
                className="inline-flex items-center gap-2 rounded-xl border border-[#EAE5DC] bg-[#FFFEFA] px-4 py-2.5 text-xs font-medium text-[#625B51] transition hover:bg-[#F0EEE7]"
              >
                <ImagePlus size={15} />
                Replace image
              </button>
            )}

            {canRemoveFramedImage && (
              <button
                type="button"
                onClick={handleRemoveImageFromFrame}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E8D7D2] bg-[#FFFEFA] px-4 py-2.5 text-xs font-medium text-[#A66F65] transition hover:bg-[#F8EFEC]"
              >
                Remove from frame
              </button>
            )}

            {canRemoveFramedImage && !isAdjustingCrop && (
              <button
                type="button"
                onClick={handleStartCropAdjustment}
                className="inline-flex items-center gap-2 rounded-xl border border-[#EAE5DC] bg-[#FFFEFA] px-4 py-2.5 text-xs font-medium text-[#625B51] transition hover:bg-[#F0EEE7]"
              >
                <ZoomIn size={15} />
                Adjust crop
              </button>
            )}

            {canRemoveFramedImage && isAdjustingCrop && (
              <div className="flex w-full flex-wrap items-center gap-1.5 rounded-xl border border-[#EAE5DC] bg-[#FFFEFA] p-2 sm:w-auto sm:gap-2">
                <span className="px-2 text-xs font-semibold text-[#89947A]">
                  Adjust crop
                </span>

                <button
                  type="button"
                  onClick={() => handleMoveCrop(0, -12)}
                  title="Move image up"
                  aria-label="Move image up"
                  className="rounded-lg p-2 text-[#625B51] hover:bg-[#F0EEE7]"
                >
                  <ArrowUp size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => handleMoveCrop(0, 12)}
                  title="Move image down"
                  aria-label="Move image down"
                  className="rounded-lg p-2 text-[#625B51] hover:bg-[#F0EEE7]"
                >
                  <ArrowDown size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => handleMoveCrop(-12, 0)}
                  title="Move image left"
                  aria-label="Move image left"
                  className="rounded-lg p-2 text-[#625B51] hover:bg-[#F0EEE7]"
                >
                  <ArrowLeft size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => handleMoveCrop(12, 0)}
                  title="Move image right"
                  aria-label="Move image right"
                  className="rounded-lg p-2 text-[#625B51] hover:bg-[#F0EEE7]"
                >
                  <ArrowRight size={16} />
                </button>

                <div className="mx-1 h-6 w-px bg-[#EAE5DC]" />

                <button
                  type="button"
                  onClick={() => handleZoomCrop("out")}
                  title="Zoom out"
                  aria-label="Zoom out"
                  className="rounded-lg p-2 text-[#625B51] hover:bg-[#F0EEE7]"
                >
                  <ZoomOut size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => handleZoomCrop("in")}
                  title="Zoom in"
                  aria-label="Zoom in"
                  className="rounded-lg p-2 text-[#625B51] hover:bg-[#F0EEE7]"
                >
                  <ZoomIn size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsAdjustingCrop(false)}
                  className="ml-1 inline-flex items-center gap-2 rounded-lg bg-[#89947A] px-3 py-2 text-xs font-medium text-white hover:bg-[#758167]"
                >
                  <Check size={14} />
                  Done
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 rounded-full bg-[#EFF1E9] px-3 py-2 text-xs font-medium text-[#748065]">
              <Check size={14} />
                {isLoadingProject
                ? "Loading moodboard..."
                : isReady
                    ? "Canvas ready"
                    : "Preparing canvas..."}
            </div>
            {saveMessage && (
                <span
                    role="status"
                    className="text-xs font-medium text-[#748065]"
                >
                    {saveMessage}
                </span>
            )}
          </div>
        </div>
      </header>

      {/* Workspace */}
      <main className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8">

        {/* Add elements toolbar */}
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-[#999184]">
            Add elements
          </span>

          <button
            type="button"
            onClick={() => handleAddText("heading")}
            className="inline-flex items-center gap-2 rounded-xl border border-[#EAE5DC] bg-[#FFFEFA] px-4 py-2.5 text-xs font-medium text-[#625B51] transition hover:bg-[#F0EEE7]"
          >
            <Type size={15} />
            Heading
          </button>

          <button
            type="button"
            onClick={() => handleAddText("subtitle")}
            className="inline-flex items-center gap-2 rounded-xl border border-[#EAE5DC] bg-[#FFFEFA] px-4 py-2.5 text-xs font-medium text-[#625B51] transition hover:bg-[#F0EEE7]"
          >
            <AlignLeft size={15} />
            Subtitle
          </button>

          <button
            type="button"
            onClick={() => handleAddText("note")}
            className="inline-flex items-center gap-2 rounded-xl border border-[#EAE5DC] bg-[#FFFEFA] px-4 py-2.5 text-xs font-medium text-[#625B51] transition hover:bg-[#F0EEE7]"
          >
            <StickyNote size={15} />
            Note
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-[#EAE5DC] bg-[#FFFEFA] px-3 py-2">
            <input
              type="color"
              value={selectedColor}
              onChange={(event) =>
                setSelectedColor(event.target.value)
              }
              aria-label="Choose a swatch color"
              className="h-7 w-7 cursor-pointer rounded-md border-0 bg-transparent p-0"
            />

            <span className="text-xs font-medium uppercase text-[#625B51]">
              {selectedColor}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddColorSwatch}
            className="inline-flex items-center gap-2 rounded-xl bg-[#89947A] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#758167]"
          >
            <Plus size={15} />
            Add color
          </button>
        </div>

        <div className="mb-6">
          <p className="text-sm text-[#898176]">
            Arrange your inspiration and start shaping your visual story.
          </p>
        </div>

        {/* Main editor container */}
        <div className="overflow-hidden rounded-3xl border border-[#EAE5DC] bg-[#FFFEFA] p-3 shadow-[0_5px_25px_rgba(65,59,47,0.04)] sm:p-5">

          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">

            {/* Main design area */}
            <div className="min-w-0">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-serif text-lg text-[#403B35]">
                  Design workspace
                </h2>

                <span className="text-[11px] text-[#999184]">
                {fabricCanvasRef.current?.getWidth() ?? BOARD_WIDTH} ×{" "}
                {fabricCanvasRef.current?.getHeight() ?? BOARD_HEIGHT} px
                </span>
              </div>

              <div className="relative flex min-h-[420px] w-full items-center justify-center overflow-auto rounded-2xl bg-[#F0EEE7] p-3 sm:min-h-[550px] sm:p-5 xl:min-h-[650px]">
                <div className="flex min-w-full w-max justify-center">
                  <div
                    className={`h-fit w-fit shrink-0 overflow-hidden rounded-sm shadow-[0_8px_30px_rgba(50,45,35,0.12)] ${
                      !isReady ? "invisible" : ""
                    }`}
                  >
                    <canvas ref={canvasElementRef} />
                  </div>
                </div>

                {!isReady && (
                  <p className="absolute text-sm text-[#898176]">
                    Preparing your moodboard...
                  </p>
                )}
              </div>
            </div>

            {/* Right sidebar */}
            <aside className="min-w-0 rounded-2xl border border-[#EAE5DC] bg-[#FDFCFA]">

              {/* Sidebar tabs */}
              <div className="grid grid-cols-4 gap-1 border-b border-[#EAE5DC] p-1.5 sm:p-2">

                <button
                  type="button"
                  onClick={() => setActiveSidebarTab("layers")}
                  className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 sm:px-2 sm:py-3 text-xs transition ${
                    activeSidebarTab === "layers"
                      ? "bg-[#EFF1E9] font-semibold text-[#748065]"
                      : "text-[#898176] hover:bg-[#F3F1EB]"
                  }`}
                >
                  <Layers size={18} />
                  Layers
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSidebarTab("palette")}
                  className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 sm:px-2 sm:py-3 text-xs transition ${
                    activeSidebarTab === "palette"
                      ? "bg-[#EFF1E9] font-semibold text-[#748065]"
                      : "text-[#898176] hover:bg-[#F3F1EB]"
                  }`}
                >
                  <Palette size={18} />
                  Palette
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSidebarTab("properties")}
                  className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 sm:px-2 sm:py-3 text-xs transition ${
                    activeSidebarTab === "properties"
                      ? "bg-[#EFF1E9] font-semibold text-[#748065]"
                      : "text-[#898176] hover:bg-[#F3F1EB]"
                  }`}
                >
                  <SlidersHorizontal size={18} />
                  Props
                </button>

                <button
                type="button"
                onClick={() => setActiveSidebarTab("background")}
                className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 sm:px-2 sm:py-3 text-xs transition ${
                    activeSidebarTab === "background"
                    ? "bg-[#EFF1E9] font-semibold text-[#748065]"
                    : "text-[#898176] hover:bg-[#F3F1EB]"
                }`}
                >
                <Sparkles size={18} />
                BG
                </button>

              </div>

              {/* Sidebar content */}
              <div className="max-h-[520px] min-h-[300px] overflow-y-auto p-3 sm:max-h-[650px] sm:p-4 xl:max-h-[720px]">

                {/* LAYERS TAB */}
                {activeSidebarTab === "layers" && (
                  <div className="space-y-5">

                    <div>
                      <h3 className="font-serif text-lg text-[#403B35]">
                        Layers
                      </h3>

                      <p className="mt-1 text-xs text-[#898176]">
                        Select and organize your moodboard elements.
                      </p>
                    </div>

                    {/* Layer ordering */}
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#898176]">
                        Arrange
                      </p>

                        <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={handleBringToFront}
                            disabled={!hasSelectedObject}
                            className="rounded-xl border border-[#E8E3DA] px-3 py-2 text-xs text-[#625B51] transition hover:bg-[#F7F5F0] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Bring to front
                        </button>

                        <button
                            type="button"
                            onClick={handleBringForward}
                            disabled={!hasSelectedObject}
                            className="rounded-xl border border-[#E8E3DA] px-3 py-2 text-xs text-[#625B51] transition hover:bg-[#F7F5F0] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Bring forward
                        </button>

                        <button
                            type="button"
                            onClick={handleSendBackward}
                            disabled={!hasSelectedObject}
                            className="rounded-xl border border-[#E8E3DA] px-3 py-2 text-xs text-[#625B51] transition hover:bg-[#F7F5F0] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Send backward
                        </button>

                        <button
                            type="button"
                            onClick={handleSendToBack}
                            disabled={!hasSelectedObject}
                            className="rounded-xl border border-[#E8E3DA] px-3 py-2 text-xs text-[#625B51] transition hover:bg-[#F7F5F0] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Send to back
                        </button>
                        </div>
                    </div>

                    {/* Individual layers */}
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#898176]">
                          Board elements
                        </p>

                        <span className="rounded-full bg-[#F2EFE8] px-2.5 py-1 text-xs text-[#766F64]">
                          {layers.length}
                        </span>
                      </div>

                      {layers.length === 0 ? (
                        <p className="rounded-xl bg-[#F7F5F0] p-4 text-center text-sm text-[#898176]">
                          No elements on this board yet.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {layers.map((object, index) => {
                            const isActive = activeLayerObject === object;

                            const isVisible = object.visible !== false;
                            const canSelect = object.selectable !== false;

                            return (
                              <div
                                key={`${index}-${getMoodboardLayerName(
                                  object,
                                  index
                                )}`}
                                className={`flex items-center gap-1 rounded-xl border p-2 transition ${
                                  isActive
                                    ? "border-[#89947A] bg-[#EFF1E9]"
                                    : "border-[#EEE9DF] bg-white hover:bg-[#FAF9F6]"
                                }`}
                              >
                                <button
                                  type="button"
                                  disabled={!canSelect}
                                  onClick={() => handleSelectLayer(object)}
                                  title={getMoodboardLayerName(
                                    object,
                                    index
                                  )}
                                  className="min-w-0 flex-1 truncate px-1 py-1 text-left text-sm text-[#514B42] disabled:cursor-default disabled:opacity-60"
                                >
                                  {getMoodboardLayerName(object, index)}
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleLayerVisibility(object)
                                  }
                                  title={
                                    isVisible ? "Hide layer" : "Show layer"
                                  }
                                  aria-label={
                                    isVisible ? "Hide layer" : "Show layer"
                                  }
                                  className="rounded-lg p-2 text-[#898176] transition hover:bg-[#F2EFE8]"
                                >
                                  {isVisible ? (
                                    <Eye size={16} />
                                  ) : (
                                    <EyeOff size={16} />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteLayer(object)}
                                  title="Delete layer"
                                  aria-label="Delete layer"
                                  className="rounded-lg p-2 text-[#A66F65] transition hover:bg-[#F8EFEC]"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* PALETTE TAB */}
                {activeSidebarTab === "palette" && (
                  <MoodboardPalettePanel
                    onImportPalette={handleImportPalette}
                  />
                )}

                {/* PROPERTIES TAB */}
                {activeSidebarTab === "properties" && (
                  <div className="space-y-4">

                    {selectedTextSettings && (
                      <MoodboardTypographyPanel
                        fontFamily={selectedTextSettings.fontFamily}
                        fontSize={selectedTextSettings.fontSize}
                        fontWeight={selectedTextSettings.fontWeight}
                        fontStyle={selectedTextSettings.fontStyle}
                        fill={selectedTextSettings.fill}
                        textAlign={selectedTextSettings.textAlign}
                        charSpacing={selectedTextSettings.charSpacing}
                        opacity={selectedTextSettings.opacity}
                        onFontFamilyChange={(value) =>
                          updateSelectedText("fontFamily", value)
                        }
                        onFontSizeChange={(value) =>
                          updateSelectedText("fontSize", value)
                        }
                        onBoldChange={handleToggleBold}
                        onItalicChange={handleToggleItalic}
                        onFillChange={(value) =>
                          updateSelectedText("fill", value)
                        }
                        onAlignmentChange={(value) =>
                          updateSelectedText("textAlign", value)
                        }
                        onCharSpacingChange={(value) =>
                          updateSelectedText("charSpacing", value)
                        }
                        onOpacityChange={(value) =>
                          updateSelectedText("opacity", value)
                        }
                      />
                    )}

                    {selectedSwatch && (
                      <div className="rounded-2xl border border-[#EAE5DC] bg-[#FFFEFA] p-4">
                        <h3 className="mb-3 font-serif text-lg text-[#403B35]">
                          Colour properties
                        </h3>

                        <label className="mb-2 block text-xs font-medium text-[#625B51]">
                          Swatch colour
                        </label>

                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            value={selectedSwatch.color}
                            onChange={(event) =>
                              handleUpdateSwatchColor(event.target.value)
                            }
                            aria-label="Change selected swatch color"
                            className="h-10 w-10 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                          />

                          <span className="text-sm font-medium uppercase text-[#625B51]">
                            {selectedSwatch.color}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={handleDeleteSwatch}
                          className="mt-4 w-full rounded-xl border border-[#E8D5D0] px-3 py-2.5 text-xs font-medium text-[#A45F55] transition hover:bg-[#FAEFEC]"
                        >
                          Delete swatch
                        </button>
                      </div>
                    )}

                    {!selectedTextSettings && !selectedSwatch && (
                      <div className="py-10 text-center">
                        <SlidersHorizontal
                          size={25}
                          className="mx-auto mb-3 text-[#B5AD9F]"
                        />

                        <h3 className="font-serif text-lg text-[#403B35]">
                          Element properties
                        </h3>

                        <p className="mt-2 text-xs leading-relaxed text-[#999184]">
                          Select an element on your moodboard to see its
                          editing options here.
                        </p>
                      </div>
                    )}
                  </div>
                )}
                {/* BACKGROUND TAB */}
                    {activeSidebarTab === "background" && (
                    <MoodboardBackgroundPanel
                        key={
                        backgroundSettings
                            ? `${backgroundSettings.category}-${backgroundSettings.presetId}-${backgroundSettings.baseColor}`
                            : "default-background"
                        }
                        initialSettings={backgroundSettings ?? undefined}
                        onApply={handleApplyBackground}
                    />
                )}
              </div>
            </aside>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-[#A29A8E]">
          Select an element to move or resize it. Double-click text to edit it.
        </p>
      </main>
    </div>
  );
}
