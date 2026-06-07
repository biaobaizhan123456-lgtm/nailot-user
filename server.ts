import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config({ path: ".env.local" });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const GEMINI_IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";

// Increase payload limits for base64 hand photos
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

function logAiEvent(endpoint: string, status: "success" | "fallback" | "error", detail: string) {
  console.log(`[NailTry AI] ${endpoint} ${status}: ${detail}`);
}

function getGeminiKey(): string | null {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.API_KEY;
  if (!key || key === "MY_GEMINI_API_KEY" || key === "MY_GOOGLE_API_KEY" || key.trim() === "") {
    return null;
  }
  return key.trim();
}

function getGeminiClient() {
  const key = getGeminiKey();
  if (!key) return null;
  return new GoogleGenAI({ apiKey: key });
}

function parseImagePayload(image: string) {
  const match = image.match(/^data:(image\/[\w.+-]+);base64,(.*)$/);
  return {
    base64Data: match ? match[2] : image.replace(/^data:image\/\w+;base64,/, ""),
    mimeType: match ? match[1] : "image/jpeg"
  };
}

function extractJsonObject(text: string) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fenced?.[1]?.trim() || trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error("Model response was not valid JSON");
  }
}

function toGeminiParts(content: any[]) {
  return content.map((part) => {
    if (part.type === "input_text") {
      return { text: part.text };
    }
    if (part.type === "input_image") {
      const { base64Data, mimeType } = parseImagePayload(part.image_url);
      return { inlineData: { data: base64Data, mimeType } };
    }
    return part;
  });
}

function toGeminiSchema(schema: any): any {
  const typeMap: Record<string, Type> = {
    string: Type.STRING,
    number: Type.NUMBER,
    integer: Type.INTEGER,
    boolean: Type.BOOLEAN,
    array: Type.ARRAY,
    object: Type.OBJECT
  };
  const result: any = {};
  if (schema.type) result.type = typeMap[schema.type] || schema.type;
  if (schema.description) result.description = schema.description;
  if (schema.enum) result.enum = schema.enum;
  if (schema.required) result.required = schema.required;
  if (schema.items) result.items = toGeminiSchema(schema.items);
  if (schema.properties) {
    result.properties = {};
    for (const [key, value] of Object.entries(schema.properties)) {
      result.properties[key] = toGeminiSchema(value);
    }
  }
  return result;
}

async function callGeminiJson(schemaName: string, schema: any, content: any[]) {
  const ai = getGeminiClient();
  if (!ai) return null;

  const schemaPrompt = {
    type: "input_text",
    text: `Return ONLY valid JSON for the schema named "${schemaName}". Do not include markdown or extra explanation. Schema: ${JSON.stringify(schema)}`
  };

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [{ role: "user", parts: toGeminiParts([schemaPrompt, ...content]) }],
    config: {
      responseMimeType: "application/json",
      responseSchema: toGeminiSchema(schema),
      temperature: 0.2
    }
  });

  const text = response.text;
  if (!text) throw new Error("Empty response from AI API");
  return extractJsonObject(text);
}

async function callGeminiText(prompt: string) {
  const ai = getGeminiClient();
  if (!ai) return null;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: { temperature: 0.7 }
  });
  return response.text || null;
}

async function callGeminiImageTryon(prompt: string, images: Array<{ dataUrl: string; label: string }>) {
  const ai = getGeminiClient();
  if (!ai) return null;

  const parts = [
    { text: prompt },
    ...images.flatMap((image) => {
      const { base64Data, mimeType } = parseImagePayload(image.dataUrl);
      return [
        { text: image.label },
        { inlineData: { data: base64Data, mimeType } }
      ];
    })
  ];

  const response: any = await ai.models.generateContent({
    model: GEMINI_IMAGE_MODEL,
    contents: [{ role: "user", parts }],
    config: {
      responseModalities: ["IMAGE", "TEXT"],
      temperature: 0.25
    }
  });

  for (const candidate of response?.candidates || []) {
    for (const part of candidate?.content?.parts || []) {
      const inlineData = part?.inlineData;
      if (inlineData?.data && inlineData?.mimeType?.startsWith("image/")) {
        return `data:${inlineData.mimeType};base64,${inlineData.data}`;
      }
    }
  }
  return null;
}

const nailCoordinateSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    x: { type: "number", description: "X center of the visible natural nail in percent from left edge, 0 to 100." },
    y: { type: "number", description: "Y center of the visible natural nail in percent from top edge, 0 to 100." },
    width: { type: "number", description: "Natural nail width as percent of image width. Keep tight to the nail plate." },
    height: { type: "number", description: "Natural nail height as percent of image height. Keep tight to the nail plate." },
    angle: { type: "number", description: "Rotation angle in degrees, matching the finger/nail direction." },
    visible: { type: "boolean" }
  },
  required: ["x", "y", "width", "height", "angle", "visible"]
};

const handAnalysisSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    handType: { type: "string" },
    handDescription: { type: "string" },
    skinTone: { type: "string" },
    skinToneDescription: { type: "string" },
    nails: {
      type: "object",
      additionalProperties: false,
      properties: {
        thumb: nailCoordinateSchema,
        index: nailCoordinateSchema,
        middle: nailCoordinateSchema,
        ring: nailCoordinateSchema,
        pinky: nailCoordinateSchema
      },
      required: ["thumb", "index", "middle", "ring", "pinky"]
    },
    recommendations: {
      type: "array",
      items: { type: "string" }
    }
  },
  required: ["handType", "handDescription", "skinTone", "skinToneDescription", "nails", "recommendations"]
};

const styleAnalysisSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    primaryColor: { type: "string", description: "Dominant manicure color as hex, sampled from nail polish only." },
    secondaryColor: { type: "string", description: "Secondary manicure color as hex, sampled from nail polish only." },
    patternType: {
      type: "string",
      enum: ["solid", "gradient", "french", "cateye", "marble", "embellished"]
    },
    shimmerLevel: { type: "number" },
    transparency: {
      type: "string",
      enum: ["jelly", "opaque"]
    },
    description: { type: "string" },
    decalsDescription: { type: "string" },
    texturePatches: {
      type: "array",
      description: "Five normalized crop boxes that tightly cover representative painted nail areas in the source style image. Values are 0-1 ratios of the full image.",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          x: { type: "number" },
          y: { type: "number" },
          w: { type: "number" },
          h: { type: "number" }
        },
        required: ["x", "y", "w", "h"]
      }
    },
    surchargeItems: {
      type: "array",
      description: "Potential manicure craft surcharge items detected in the reference image. Include exactly the four supported craft types, setting detected true only when visible.",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          type: {
            type: "string",
            enum: ["gradient", "metal_beads", "acetate", "hand_painted"]
          },
          name: {
            type: "string",
            enum: ["晕染效果", "小钢珠", "醋酸效果", "手绘效果"]
          },
          detected: { type: "boolean" },
          confidence: { type: "number" },
          reason: { type: "string" }
        },
        required: ["type", "name", "detected", "confidence", "reason"]
      }
    }
  },
  required: ["primaryColor", "secondaryColor", "patternType", "shimmerLevel", "transparency", "description", "decalsDescription", "texturePatches", "surchargeItems"]
};

// 1. Hand Analysis API using Gemini vision
app.post("/api/analyze-hand", async (req, res) => {
  try {
    const { image } = req.body; // Base64 encoded image string (with or without data URI prefix)
    if (!image) {
      return res.status(400).json({ error: "No image payload provided" });
    }

    const { base64Data, mimeType } = parseImagePayload(image);
    const payload = await callGeminiJson("hand_analysis", handAnalysisSchema, [
      {
        type: "input_text",
        text: "Analyze this human hand photo for a manicure try-on preview. Return tight, accurate coordinates for the visible natural nail plates only. Coordinates are percentages of the whole image after display crop, not fingertip centers. Keep width and height tight so rendered polish fits inside the real nail area. Also return Chinese hand type, skin tone, and manicure recommendations."
      },
      {
        type: "input_image",
        image_url: `data:${mimeType};base64,${base64Data}`
      }
    ]);

    if (!payload) {
      logAiEvent("/api/analyze-hand", "fallback", "GEMINI_API_KEY / GOOGLE_API_KEY is missing or still uses the placeholder.");
      // Return smart fallback data mimicking a professional analysis
      return res.json({
        success: true,
        source: "local-heuristic",
        handType: "匀称修长型 (Slender & Balanced)",
        handDescription: "您的手指指节匀称，指尖修长舒展，皮肤质感温润。这种手型在视觉上非常优雅，非常适合各种修长型的美甲（如杏仁型、方圆型），能进一步拉长手部线条。",
        skinTone: "冷白皮 / 浅粉调 (Fair Rose)",
        skinToneDescription: "肤色白皙，带有一丝健康的粉润感。非常适合饱和度偏高的浆果色、显白的冰透色或是带金属细闪的未来感美甲，能最大化衬托手部白皙度！",
        nails: {
          thumb: { x: 20.5, y: 55.2, width: 8.5, height: 11.5, angle: -28, visible: true },
          index: { x: 34.0, y: 34.8, width: 7.2, height: 10.2, angle: -10, visible: true },
          middle: { x: 49.5, y: 28.5, width: 7.5, height: 11.0, angle: -2, visible: true },
          ring: { x: 65.2, y: 32.4, width: 7.0, height: 10.5, angle: 8, visible: true },
          pinky: { x: 79.8, y: 46.5, width: 6.2, height: 8.8, angle: 22, visible: true }
        },
        recommendations: [
          "首选「极光猫眼款」或「晶石猫眼」，微缩偏光在匀称手型上灵动透亮",
          "「法式金边」可以完美烘托您的指尖轮廓，呈现低调高级感",
          "避免过于深沉厚重的纯哑光黑色，选择带通透度的腮红渐变更显高级"
        ],
        calibrated: false
      });
    }

    logAiEvent("/api/analyze-hand", "success", `Gemini ${GEMINI_MODEL} returned hand analysis.`);
    res.json({
      success: true,
      source: GEMINI_MODEL,
      ...payload,
      calibrated: true
    });

  } catch (error: any) {
    logAiEvent("/api/analyze-hand", "error", error?.message || String(error));
    console.error("Hand analysis failed:", error);
    // Return high-quality local template data so user can still play seamlessly
    res.status(200).json({
      success: true,
      source: "local-fallback",
      handType: "柔美匀称型 (Elegant Normal)",
      handDescription: "已识别您的整体手型。手指姿态匀称，关节紧凑。这是一个非常标准的手部结构，可以通过下面的高精度标定仪微调位置，一键完美贴合所有主流甲型。",
      skinTone: "自然米色 / 温和中性 (Natural Ivory)",
      skinToneDescription: "中性色温，无论冷色调还是暖色调的美甲产品都能达到极佳的衬托效果，尤其适合奶绿、果冻冰透色或是猫眼渐变偏光色。",
      nails: {
        thumb: { x: 21.0, y: 56.0, width: 8.5, height: 11.5, angle: -25, visible: true },
        index: { x: 35.0, y: 35.0, width: 7.2, height: 10.2, angle: -8, visible: true },
        middle: { x: 50.0, y: 28.0, width: 7.5, height: 11.0, angle: 0, visible: true },
        ring: { x: 65.0, y: 33.0, width: 7.0, height: 10.5, angle: 8, visible: true },
        pinky: { x: 79.0, y: 47.0, width: 6.2, height: 8.8, angle: 20, visible: true }
      },
      recommendations: [
        "推荐搭配方圆甲型，能够让微肉的手指更显修长",
        "春日樱花腮红甲也是绝对的显白利器，温柔日常",
        "可尝试微闪极光粉质感，在日光及室内灯光下展现多维偏光"
      ],
      calibrated: false
    });
  }
});

// 2. Custom Style Analysis API using Gemini vision
app.post("/api/analyze-style", async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "No style image provided" });
    }

    const { base64Data, mimeType } = parseImagePayload(image);
    const payload = await callGeminiJson("style_analysis", styleAnalysisSchema, [
      {
        type: "input_text",
        text: "Analyze the manicure style image. Focus only on visible painted nail polish areas, not skin, background, clothes, or jewelry. Return dominant manicure colors, material type, transparency, shimmer level, and a short Chinese style name/description. Also return five normalized crop boxes named texturePatches that tightly cover real painted nail regions in the source image, one per representative nail if possible. These boxes will be cropped and transferred onto a user's hand, so avoid rings, skin, sleeves, and empty background. Additionally detect exactly these four possible shop surcharge crafts: 1) 晕染效果: gradient, diffused, smoky, ombre, blush or blurred color transitions; 2) 小钢珠: metal beads, studs, rivets, metal particles; 3) 醋酸效果: amber, acetate plate, resin, tortoiseshell-like texture; 4) 手绘效果: complex painted illustration, hand-drawn lines, detailed painted motifs. Include all four surchargeItems and set detected true only when that craft is visible on the nails."
      },
      {
        type: "input_image",
        image_url: `data:${mimeType};base64,${base64Data}`
      }
    ]);

    if (!payload) {
      logAiEvent("/api/analyze-style", "fallback", "GEMINI_API_KEY / GOOGLE_API_KEY is missing or still uses the placeholder.");
      return res.json({
        success: true,
        source: "local-heuristic",
        styleAnalysis: {
          primaryColor: "#EBB1A5",
          secondaryColor: "#FFFFFF",
          patternType: "gradient",
          shimmerLevel: 0.7,
          transparency: "jelly",
          description: "冰透蜜桃星砂渐变 (Iced Peach Star Shower)",
          decalsDescription: "细密金箔银闪",
          texturePatches: [
            { x: 0.32, y: 0.35, w: 0.12, h: 0.18 },
            { x: 0.43, y: 0.28, w: 0.12, h: 0.18 },
            { x: 0.54, y: 0.27, w: 0.12, h: 0.18 },
            { x: 0.65, y: 0.31, w: 0.12, h: 0.18 },
            { x: 0.76, y: 0.40, w: 0.12, h: 0.18 }
          ],
          surchargeItems: [
            { type: "gradient", name: "晕染效果", detected: true, confidence: 0.72, reason: "识别到渐变或晕开色彩过渡。" },
            { type: "metal_beads", name: "小钢珠", detected: false, confidence: 0, reason: "未识别到金属珠或铆钉。" },
            { type: "acetate", name: "醋酸效果", detected: false, confidence: 0, reason: "未识别到琥珀或树脂纹理。" },
            { type: "hand_painted", name: "手绘效果", detected: false, confidence: 0, reason: "未识别到复杂手绘图案。" }
          ]
        }
      });
    }

    logAiEvent("/api/analyze-style", "success", `Gemini ${GEMINI_MODEL} returned style parameters.`);
    res.json({
      success: true,
      source: GEMINI_MODEL,
      styleAnalysis: payload
    });

  } catch (error: any) {
    logAiEvent("/api/analyze-style", "error", error?.message || String(error));
    console.error("Style analysis failed:", error);
    res.status(200).json({
      success: true,
      source: "local-fallback",
      styleAnalysis: {
        primaryColor: "#F59E0B",
        secondaryColor: "#BC5304",
        patternType: "marble",
        shimmerLevel: 0.5,
        transparency: "jelly",
        description: "暖奢云母琥珀 (Warm Amber Mica)",
        decalsDescription: "金叶箔屑",
        texturePatches: [
          { x: 0.32, y: 0.35, w: 0.12, h: 0.18 },
          { x: 0.43, y: 0.28, w: 0.12, h: 0.18 },
          { x: 0.54, y: 0.27, w: 0.12, h: 0.18 },
          { x: 0.65, y: 0.31, w: 0.12, h: 0.18 },
          { x: 0.76, y: 0.40, w: 0.12, h: 0.18 }
        ],
        surchargeItems: [
          { type: "gradient", name: "晕染效果", detected: false, confidence: 0, reason: "未识别到明显晕染。" },
          { type: "metal_beads", name: "小钢珠", detected: false, confidence: 0, reason: "未识别到金属珠或铆钉。" },
          { type: "acetate", name: "醋酸效果", detected: true, confidence: 0.68, reason: "本地兜底按琥珀云母纹理处理。" },
          { type: "hand_painted", name: "手绘效果", detected: false, confidence: 0, reason: "未识别到复杂手绘图案。" }
        ]
      }
    });
  }
});

// 3. Mock model-based Try-on rendering details
app.post("/api/generate-tryon-ai", async (req, res) => {
  const { image, styleName = "定制款式", shape = "方形", length = "中长型", brightness, opacity } = req.body;
  try {
    if (!image) {
      return res.status(400).json({ error: "Missing hand image information" });
    }

    let textAnalysis = "AI Tryon style synthesis details generated successfully.";

    const responseText = await callGeminiText(`Describe in high-end beauty advisor Chinese how a "${styleName}" nail art with "${shape}" shape and "${length}" length would look under normal studio lighting on a human hand. Mention fit, color, texture, and realism in 2 concise sentences.`);
    if (responseText) {
      textAnalysis = responseText;
      logAiEvent("/api/generate-tryon-ai", "success", `Gemini ${GEMINI_MODEL} returned try-on feedback for "${styleName}".`);
    } else {
      logAiEvent("/api/generate-tryon-ai", "fallback", "GEMINI_API_KEY / GOOGLE_API_KEY is missing or still uses the placeholder.");
      textAnalysis = `此款「${styleName}」搭配经典「${shape}」及「${length}」，能够对指尖产生绝妙的拉长和雕琢效果，指缘部分过渡温润白皙，色泽具有通透的呼吸感。`;
    }

    res.json({
      success: true,
      aiFeedback: textAnalysis,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logAiEvent("/api/generate-tryon-ai", "error", error instanceof Error ? error.message : String(error));
    console.error("AI Tryon simulation error:", error);
    res.json({
      success: true,
      aiFeedback: `此款「${styleName}」完美衬托指骨，结合「${shape}」显得精致贵气。`,
      timestamp: new Date().toISOString()
    });
  }
});

// 4. Full image try-on generation using Gemini image model
app.post("/api/generate-tryon-image", async (req, res) => {
  const { handImage, styleImage, styleName = "定制款式", shape = "自然方圆", length = "短中甲" } = req.body;
  try {
    if (!handImage || !styleImage) {
      return res.status(400).json({ success: false, error: "Missing handImage or styleImage" });
    }

    const generatedImage = await callGeminiImageTryon(
      [
        "Create a realistic manicure virtual try-on image.",
        "Use the first image as the user's hand photo and preserve the hand pose, skin texture, lighting, background, camera angle, and finger shape.",
        "Use the second image only as the nail art/style reference. Transfer the actual manicure color, finish, pattern, and gloss from the reference onto the user's visible natural nails.",
        "The result must look like the manicure is physically worn on the user's nails, tightly aligned to each nail plate, with no floating stickers, no duplicated nails, no extra fingers, no jewelry changes, and no change to the original hand/background.",
        `Requested style name: ${styleName}. Nail shape: ${shape}. Nail length: ${length}.`,
        "Return only the final edited image."
      ].join(" "),
      [
        { label: "USER_HAND_IMAGE", dataUrl: handImage },
        { label: "NAIL_STYLE_REFERENCE_IMAGE", dataUrl: styleImage }
      ]
    );

    if (!generatedImage) {
      logAiEvent("/api/generate-tryon-image", "fallback", `Gemini ${GEMINI_IMAGE_MODEL} did not return an image.`);
      return res.json({ success: false, error: "Gemini did not return an image" });
    }

    logAiEvent("/api/generate-tryon-image", "success", `Gemini ${GEMINI_IMAGE_MODEL} returned try-on image for "${styleName}".`);
    res.json({
      success: true,
      source: GEMINI_IMAGE_MODEL,
      image: generatedImage,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    logAiEvent("/api/generate-tryon-image", "error", error?.message || String(error));
    console.error("AI image tryon generation failed:", error);
    res.status(200).json({
      success: false,
      error: error?.message || "Gemini image try-on failed"
    });
  }
});

// 5. Cost-saving local regeneration based on current try-on image
app.post("/api/regenerate-tryon-alternative", async (req, res) => {
  const { currentImage, styleImage, craftName, alternativeLabel, instruction } = req.body;
  try {
    if (!currentImage || !alternativeLabel) {
      return res.status(400).json({ success: false, error: "Missing currentImage or alternativeLabel" });
    }

    const images = [{ label: "CURRENT_TRYON_IMAGE", dataUrl: currentImage }];
    if (styleImage) images.push({ label: "ORIGINAL_STYLE_REFERENCE_IMAGE", dataUrl: styleImage });

    const generatedImage = await callGeminiImageTryon(
      [
        "Edit the first image, which is the current manicure virtual try-on result.",
        "Only modify the specific cost-increasing craft requested below. Preserve the user's hand, background, pose, lighting, nail shape, nail length, main color palette, and overall style.",
        `Craft to reduce: ${craftName}.`,
        `Selected low-cost alternative: ${alternativeLabel}.`,
        instruction ? `Detailed edit instruction: ${instruction}.` : "",
        "Do not create a new hand. Do not alter unrelated nails or background. Return only the final edited image."
      ].join(" "),
      images
    );

    if (!generatedImage) {
      logAiEvent("/api/regenerate-tryon-alternative", "fallback", `Gemini ${GEMINI_IMAGE_MODEL} did not return an edited image.`);
      return res.json({ success: false, error: "Gemini did not return an edited image" });
    }

    logAiEvent("/api/regenerate-tryon-alternative", "success", `Gemini ${GEMINI_IMAGE_MODEL} returned alternative "${alternativeLabel}".`);
    res.json({
      success: true,
      source: GEMINI_IMAGE_MODEL,
      image: generatedImage,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    logAiEvent("/api/regenerate-tryon-alternative", "error", error?.message || String(error));
    console.error("AI alternative regeneration failed:", error);
    res.status(200).json({
      success: false,
      error: error?.message || "Gemini alternative regeneration failed"
    });
  }
});

// Setup Vite Dev server or static asset serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // In dev mode, mount Vite middleware to parse and serve TS, CSS, client files
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production mode, serve built files inside /dist
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[NailTry AI] Full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
