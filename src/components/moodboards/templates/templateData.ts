
export type MoodboardTemplateElement =
  | {
      type: "text";
      text: string;
      x: number;
      y: number;
      fontSize: number;
      fontFamily: string;
      fontWeight?: string;
      fill: string;
    }
  | {
      type: "image-frame";
      x: number;
      y: number;
      width: number;
      height: number;
      shape: "rectangle";
      placeholderColor: string;
    }
  | {
      type: "rectangle";
      x: number;
      y: number;
      width: number;
      height: number;
      fill: string;
    }
  | {
      type: "circle";
      x: number;
      y: number;
      radius: number;
      fill: string;
    };

export type MoodboardTemplate = {
  id: string;
  name: string;
  category: string;
  description: string;
  previewColors: string[];
  backgroundColor: string;
  width: number;
  height: number;
  elements: MoodboardTemplateElement[];
};

export const moodboardTemplates: MoodboardTemplate[] = [
  {
    id: "editorial",
    name: "Editorial",
    category: "Creative",
    description: "A refined layout for visual stories and creative direction.",
    previewColors: ["#E9DED0", "#8B7665", "#C5B5A5", "#F8F3EC"],
    backgroundColor: "#F8F3EC",
    width: 900,
    height: 650,
    elements: [
      {
        type: "text",
        text: "THE ART OF LIVING",
        x: 55,
        y: 45,
        fontSize: 38,
        fontFamily: "Cormorant Garamond",
        fontWeight: "bold",
        fill: "#40372F",
      },
      {
        type: "text",
        text: "A visual collection of inspiration",
        x: 58,
        y: 95,
        fontSize: 17,
        fontFamily: "DM Sans",
        fill: "#827568",
      },
      {
        type: "image-frame",
        x: 55,
        y: 155,
        width: 360,
        height: 410,
        shape: "rectangle",
        placeholderColor: "#E9DED0",
      },
      {
        type: "image-frame",
        x: 435,
        y: 155,
        width: 195,
        height: 190,
        shape: "rectangle",
        placeholderColor: "#C5B5A5",
      },
      {
        type: "image-frame",
        x: 650,
        y: 155,
        width: 195,
        height: 190,
        shape: "rectangle",
        placeholderColor: "#D9C8B8",
      },
      {
        type: "image-frame",
        x: 435,
        y: 365,
        width: 410,
        height: 200,
        shape: "rectangle",
        placeholderColor: "#B9A38F",
      },
    ],
  },

  {
    id: "branding",
    name: "Brand Identity",
    category: "Design",
    description: "Bring together brand colors, typography and visual direction.",
    previewColors: ["#D8C7B5", "#8C9A83", "#F0E8DC", "#50483F"],
    backgroundColor: "#F5F0E8",
    width: 900,
    height: 650,
    elements: [
      {
        type: "text",
        text: "BRAND IDENTITY",
        x: 55,
        y: 45,
        fontSize: 38,
        fontFamily: "Cormorant Garamond",
        fontWeight: "bold",
        fill: "#50483F",
      },
      {
        type: "text",
        text: "A collection of brand direction and visual language",
        x: 58,
        y: 95,
        fontSize: 16,
        fontFamily: "DM Sans",
        fill: "#81766B",
      },
      {
        type: "circle",
        x: 115,
        y: 210,
        radius: 65,
        fill: "#D8C7B5",
      },
      {
        type: "circle",
        x: 285,
        y: 210,
        radius: 65,
        fill: "#8C9A83",
      },
      {
        type: "circle",
        x: 455,
        y: 210,
        radius: 65,
        fill: "#F0E8DC",
      },
      {
        type: "circle",
        x: 625,
        y: 210,
        radius: 65,
        fill: "#50483F",
      },
      {
        type: "image-frame",
        x: 55,
        y: 390,
        width: 790,
        height: 175,
        shape: "rectangle",
        placeholderColor: "#E5DACE",
      },
    ],
  },

  {
    id: "interior",
    name: "Interior Design",
    category: "Spaces",
    description: "Collect textures, materials and inspiration for a space.",
    previewColors: ["#D6C5AF", "#A4A18C", "#EAE2D5", "#877565"],
    backgroundColor: "#F3EEE5",
    width: 900,
    height: 650,
    elements: [
      {
        type: "text",
        text: "SPACES & TEXTURES",
        x: 55,
        y: 45,
        fontSize: 38,
        fontFamily: "Cormorant Garamond",
        fontWeight: "bold",
        fill: "#51483D",
      },
      {
        type: "text",
        text: "Interior inspiration board",
        x: 58,
        y: 95,
        fontSize: 16,
        fontFamily: "DM Sans",
        fill: "#84796C",
      },
      {
        type: "image-frame",
        x: 55,
        y: 155,
        width: 250,
        height: 390,
        shape: "rectangle",
        placeholderColor: "#D6C5AF",
      },
      {
        type: "image-frame",
        x: 325,
        y: 155,
        width: 250,
        height: 185,
        shape: "rectangle",
        placeholderColor: "#A4A18C",
      },
      {
        type: "image-frame",
        x: 595,
        y: 155,
        width: 250,
        height: 185,
        shape: "rectangle",
        placeholderColor: "#EAE2D5",
      },
      {
        type: "image-frame",
        x: 325,
        y: 360,
        width: 520,
        height: 185,
        shape: "rectangle",
        placeholderColor: "#877565",
      },
    ],
  },

  {
    id: "fashion",
    name: "Fashion Direction",
    category: "Style",
    description: "Explore colors, silhouettes and inspiration for a collection.",
    previewColors: ["#D8B7AE", "#B7A0A0", "#E9DCD2", "#5B4B49"],
    backgroundColor: "#F7F0EB",
    width: 900,
    height: 650,
    elements: [
      {
        type: "text",
        text: "THE STYLE EDIT",
        x: 55,
        y: 45,
        fontSize: 40,
        fontFamily: "Cormorant Garamond",
        fontWeight: "bold",
        fill: "#51413F",
      },
      {
        type: "text",
        text: "Fashion concepts & inspiration",
        x: 58,
        y: 98,
        fontSize: 16,
        fontFamily: "DM Sans",
        fill: "#927C78",
      },
      {
        type: "image-frame",
        x: 55,
        y: 155,
        width: 250,
        height: 390,
        shape: "rectangle",
        placeholderColor: "#D8B7AE",
      },
      {
        type: "image-frame",
        x: 325,
        y: 155,
        width: 250,
        height: 185,
        shape: "rectangle",
        placeholderColor: "#B7A0A0",
      },
      {
        type: "image-frame",
        x: 595,
        y: 155,
        width: 250,
        height: 185,
        shape: "rectangle",
        placeholderColor: "#E9DCD2",
      },
      {
        type: "image-frame",
        x: 325,
        y: 360,
        width: 520,
        height: 185,
        shape: "rectangle",
        placeholderColor: "#5B4B49",
      },
    ],
  },
];
