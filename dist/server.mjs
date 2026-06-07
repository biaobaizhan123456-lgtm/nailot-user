// server.ts
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
dotenv.config({ path: ".env.local" });
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var PORT = 3e3;
var GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
var GEMINI_IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));
function logAiEvent(endpoint, status, detail) {
  console.log(`[NailTry AI] ${endpoint} ${status}: ${detail}`);
}
function getGeminiKey() {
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
function parseImagePayload(image) {
  const match = image.match(/^data:(image\/[\w.+-]+);base64,(.*)$/);
  return {
    base64Data: match ? match[2] : image.replace(/^data:image\/\w+;base64,/, ""),
    mimeType: match ? match[1] : "image/jpeg"
  };
}
function extractJsonObject(text) {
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
function toGeminiParts(content) {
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
function toGeminiSchema(schema) {
  const typeMap = {
    string: Type.STRING,
    number: Type.NUMBER,
    integer: Type.INTEGER,
    boolean: Type.BOOLEAN,
    array: Type.ARRAY,
    object: Type.OBJECT
  };
  const result = {};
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
async function callGeminiJson(schemaName, schema, content) {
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
async function callGeminiText(prompt) {
  const ai = getGeminiClient();
  if (!ai) return null;
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: { temperature: 0.7 }
  });
  return response.text || null;
}
async function callGeminiImageTryon(prompt, images) {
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
  const response = await ai.models.generateContent({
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
var nailCoordinateSchema = {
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
var handAnalysisSchema = {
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
var styleAnalysisSchema = {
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
            enum: ["\u6655\u67D3\u6548\u679C", "\u5C0F\u94A2\u73E0", "\u918B\u9178\u6548\u679C", "\u624B\u7ED8\u6548\u679C"]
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
app.post("/api/analyze-hand", async (req, res) => {
  try {
    const { image } = req.body;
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
      return res.json({
        success: true,
        source: "local-heuristic",
        handType: "\u5300\u79F0\u4FEE\u957F\u578B (Slender & Balanced)",
        handDescription: "\u60A8\u7684\u624B\u6307\u6307\u8282\u5300\u79F0\uFF0C\u6307\u5C16\u4FEE\u957F\u8212\u5C55\uFF0C\u76AE\u80A4\u8D28\u611F\u6E29\u6DA6\u3002\u8FD9\u79CD\u624B\u578B\u5728\u89C6\u89C9\u4E0A\u975E\u5E38\u4F18\u96C5\uFF0C\u975E\u5E38\u9002\u5408\u5404\u79CD\u4FEE\u957F\u578B\u7684\u7F8E\u7532\uFF08\u5982\u674F\u4EC1\u578B\u3001\u65B9\u5706\u578B\uFF09\uFF0C\u80FD\u8FDB\u4E00\u6B65\u62C9\u957F\u624B\u90E8\u7EBF\u6761\u3002",
        skinTone: "\u51B7\u767D\u76AE / \u6D45\u7C89\u8C03 (Fair Rose)",
        skinToneDescription: "\u80A4\u8272\u767D\u7699\uFF0C\u5E26\u6709\u4E00\u4E1D\u5065\u5EB7\u7684\u7C89\u6DA6\u611F\u3002\u975E\u5E38\u9002\u5408\u9971\u548C\u5EA6\u504F\u9AD8\u7684\u6D46\u679C\u8272\u3001\u663E\u767D\u7684\u51B0\u900F\u8272\u6216\u662F\u5E26\u91D1\u5C5E\u7EC6\u95EA\u7684\u672A\u6765\u611F\u7F8E\u7532\uFF0C\u80FD\u6700\u5927\u5316\u886C\u6258\u624B\u90E8\u767D\u7699\u5EA6\uFF01",
        nails: {
          thumb: { x: 20.5, y: 55.2, width: 8.5, height: 11.5, angle: -28, visible: true },
          index: { x: 34, y: 34.8, width: 7.2, height: 10.2, angle: -10, visible: true },
          middle: { x: 49.5, y: 28.5, width: 7.5, height: 11, angle: -2, visible: true },
          ring: { x: 65.2, y: 32.4, width: 7, height: 10.5, angle: 8, visible: true },
          pinky: { x: 79.8, y: 46.5, width: 6.2, height: 8.8, angle: 22, visible: true }
        },
        recommendations: [
          "\u9996\u9009\u300C\u6781\u5149\u732B\u773C\u6B3E\u300D\u6216\u300C\u6676\u77F3\u732B\u773C\u300D\uFF0C\u5FAE\u7F29\u504F\u5149\u5728\u5300\u79F0\u624B\u578B\u4E0A\u7075\u52A8\u900F\u4EAE",
          "\u300C\u6CD5\u5F0F\u91D1\u8FB9\u300D\u53EF\u4EE5\u5B8C\u7F8E\u70D8\u6258\u60A8\u7684\u6307\u5C16\u8F6E\u5ED3\uFF0C\u5448\u73B0\u4F4E\u8C03\u9AD8\u7EA7\u611F",
          "\u907F\u514D\u8FC7\u4E8E\u6DF1\u6C89\u539A\u91CD\u7684\u7EAF\u54D1\u5149\u9ED1\u8272\uFF0C\u9009\u62E9\u5E26\u901A\u900F\u5EA6\u7684\u816E\u7EA2\u6E10\u53D8\u66F4\u663E\u9AD8\u7EA7"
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
  } catch (error) {
    logAiEvent("/api/analyze-hand", "error", error?.message || String(error));
    console.error("Hand analysis failed:", error);
    res.status(200).json({
      success: true,
      source: "local-fallback",
      handType: "\u67D4\u7F8E\u5300\u79F0\u578B (Elegant Normal)",
      handDescription: "\u5DF2\u8BC6\u522B\u60A8\u7684\u6574\u4F53\u624B\u578B\u3002\u624B\u6307\u59FF\u6001\u5300\u79F0\uFF0C\u5173\u8282\u7D27\u51D1\u3002\u8FD9\u662F\u4E00\u4E2A\u975E\u5E38\u6807\u51C6\u7684\u624B\u90E8\u7ED3\u6784\uFF0C\u53EF\u4EE5\u901A\u8FC7\u4E0B\u9762\u7684\u9AD8\u7CBE\u5EA6\u6807\u5B9A\u4EEA\u5FAE\u8C03\u4F4D\u7F6E\uFF0C\u4E00\u952E\u5B8C\u7F8E\u8D34\u5408\u6240\u6709\u4E3B\u6D41\u7532\u578B\u3002",
      skinTone: "\u81EA\u7136\u7C73\u8272 / \u6E29\u548C\u4E2D\u6027 (Natural Ivory)",
      skinToneDescription: "\u4E2D\u6027\u8272\u6E29\uFF0C\u65E0\u8BBA\u51B7\u8272\u8C03\u8FD8\u662F\u6696\u8272\u8C03\u7684\u7F8E\u7532\u4EA7\u54C1\u90FD\u80FD\u8FBE\u5230\u6781\u4F73\u7684\u886C\u6258\u6548\u679C\uFF0C\u5C24\u5176\u9002\u5408\u5976\u7EFF\u3001\u679C\u51BB\u51B0\u900F\u8272\u6216\u662F\u732B\u773C\u6E10\u53D8\u504F\u5149\u8272\u3002",
      nails: {
        thumb: { x: 21, y: 56, width: 8.5, height: 11.5, angle: -25, visible: true },
        index: { x: 35, y: 35, width: 7.2, height: 10.2, angle: -8, visible: true },
        middle: { x: 50, y: 28, width: 7.5, height: 11, angle: 0, visible: true },
        ring: { x: 65, y: 33, width: 7, height: 10.5, angle: 8, visible: true },
        pinky: { x: 79, y: 47, width: 6.2, height: 8.8, angle: 20, visible: true }
      },
      recommendations: [
        "\u63A8\u8350\u642D\u914D\u65B9\u5706\u7532\u578B\uFF0C\u80FD\u591F\u8BA9\u5FAE\u8089\u7684\u624B\u6307\u66F4\u663E\u4FEE\u957F",
        "\u6625\u65E5\u6A31\u82B1\u816E\u7EA2\u7532\u4E5F\u662F\u7EDD\u5BF9\u7684\u663E\u767D\u5229\u5668\uFF0C\u6E29\u67D4\u65E5\u5E38",
        "\u53EF\u5C1D\u8BD5\u5FAE\u95EA\u6781\u5149\u7C89\u8D28\u611F\uFF0C\u5728\u65E5\u5149\u53CA\u5BA4\u5185\u706F\u5149\u4E0B\u5C55\u73B0\u591A\u7EF4\u504F\u5149"
      ],
      calibrated: false
    });
  }
});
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
        text: "Analyze the manicure style image. Focus only on visible painted nail polish areas, not skin, background, clothes, or jewelry. Return dominant manicure colors, material type, transparency, shimmer level, and a short Chinese style name/description. Also return five normalized crop boxes named texturePatches that tightly cover real painted nail regions in the source image, one per representative nail if possible. These boxes will be cropped and transferred onto a user's hand, so avoid rings, skin, sleeves, and empty background. Additionally detect exactly these four possible shop surcharge crafts: 1) \u6655\u67D3\u6548\u679C: gradient, diffused, smoky, ombre, blush or blurred color transitions; 2) \u5C0F\u94A2\u73E0: metal beads, studs, rivets, metal particles; 3) \u918B\u9178\u6548\u679C: amber, acetate plate, resin, tortoiseshell-like texture; 4) \u624B\u7ED8\u6548\u679C: complex painted illustration, hand-drawn lines, detailed painted motifs. Include all four surchargeItems and set detected true only when that craft is visible on the nails."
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
          description: "\u51B0\u900F\u871C\u6843\u661F\u7802\u6E10\u53D8 (Iced Peach Star Shower)",
          decalsDescription: "\u7EC6\u5BC6\u91D1\u7B94\u94F6\u95EA",
          texturePatches: [
            { x: 0.32, y: 0.35, w: 0.12, h: 0.18 },
            { x: 0.43, y: 0.28, w: 0.12, h: 0.18 },
            { x: 0.54, y: 0.27, w: 0.12, h: 0.18 },
            { x: 0.65, y: 0.31, w: 0.12, h: 0.18 },
            { x: 0.76, y: 0.4, w: 0.12, h: 0.18 }
          ],
          surchargeItems: [
            { type: "gradient", name: "\u6655\u67D3\u6548\u679C", detected: true, confidence: 0.72, reason: "\u8BC6\u522B\u5230\u6E10\u53D8\u6216\u6655\u5F00\u8272\u5F69\u8FC7\u6E21\u3002" },
            { type: "metal_beads", name: "\u5C0F\u94A2\u73E0", detected: false, confidence: 0, reason: "\u672A\u8BC6\u522B\u5230\u91D1\u5C5E\u73E0\u6216\u94C6\u9489\u3002" },
            { type: "acetate", name: "\u918B\u9178\u6548\u679C", detected: false, confidence: 0, reason: "\u672A\u8BC6\u522B\u5230\u7425\u73C0\u6216\u6811\u8102\u7EB9\u7406\u3002" },
            { type: "hand_painted", name: "\u624B\u7ED8\u6548\u679C", detected: false, confidence: 0, reason: "\u672A\u8BC6\u522B\u5230\u590D\u6742\u624B\u7ED8\u56FE\u6848\u3002" }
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
  } catch (error) {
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
        description: "\u6696\u5962\u4E91\u6BCD\u7425\u73C0 (Warm Amber Mica)",
        decalsDescription: "\u91D1\u53F6\u7B94\u5C51",
        texturePatches: [
          { x: 0.32, y: 0.35, w: 0.12, h: 0.18 },
          { x: 0.43, y: 0.28, w: 0.12, h: 0.18 },
          { x: 0.54, y: 0.27, w: 0.12, h: 0.18 },
          { x: 0.65, y: 0.31, w: 0.12, h: 0.18 },
          { x: 0.76, y: 0.4, w: 0.12, h: 0.18 }
        ],
        surchargeItems: [
          { type: "gradient", name: "\u6655\u67D3\u6548\u679C", detected: false, confidence: 0, reason: "\u672A\u8BC6\u522B\u5230\u660E\u663E\u6655\u67D3\u3002" },
          { type: "metal_beads", name: "\u5C0F\u94A2\u73E0", detected: false, confidence: 0, reason: "\u672A\u8BC6\u522B\u5230\u91D1\u5C5E\u73E0\u6216\u94C6\u9489\u3002" },
          { type: "acetate", name: "\u918B\u9178\u6548\u679C", detected: true, confidence: 0.68, reason: "\u672C\u5730\u515C\u5E95\u6309\u7425\u73C0\u4E91\u6BCD\u7EB9\u7406\u5904\u7406\u3002" },
          { type: "hand_painted", name: "\u624B\u7ED8\u6548\u679C", detected: false, confidence: 0, reason: "\u672A\u8BC6\u522B\u5230\u590D\u6742\u624B\u7ED8\u56FE\u6848\u3002" }
        ]
      }
    });
  }
});
app.post("/api/generate-tryon-ai", async (req, res) => {
  const { image, styleName = "\u5B9A\u5236\u6B3E\u5F0F", shape = "\u65B9\u5F62", length = "\u4E2D\u957F\u578B", brightness, opacity } = req.body;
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
      textAnalysis = `\u6B64\u6B3E\u300C${styleName}\u300D\u642D\u914D\u7ECF\u5178\u300C${shape}\u300D\u53CA\u300C${length}\u300D\uFF0C\u80FD\u591F\u5BF9\u6307\u5C16\u4EA7\u751F\u7EDD\u5999\u7684\u62C9\u957F\u548C\u96D5\u7422\u6548\u679C\uFF0C\u6307\u7F18\u90E8\u5206\u8FC7\u6E21\u6E29\u6DA6\u767D\u7699\uFF0C\u8272\u6CFD\u5177\u6709\u901A\u900F\u7684\u547C\u5438\u611F\u3002`;
    }
    res.json({
      success: true,
      aiFeedback: textAnalysis,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (error) {
    logAiEvent("/api/generate-tryon-ai", "error", error instanceof Error ? error.message : String(error));
    console.error("AI Tryon simulation error:", error);
    res.json({
      success: true,
      aiFeedback: `\u6B64\u6B3E\u300C${styleName}\u300D\u5B8C\u7F8E\u886C\u6258\u6307\u9AA8\uFF0C\u7ED3\u5408\u300C${shape}\u300D\u663E\u5F97\u7CBE\u81F4\u8D35\u6C14\u3002`,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  }
});
app.post("/api/generate-tryon-image", async (req, res) => {
  const { handImage, styleImage, styleName = "\u5B9A\u5236\u6B3E\u5F0F", shape = "\u81EA\u7136\u65B9\u5706", length = "\u77ED\u4E2D\u7532" } = req.body;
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
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (error) {
    logAiEvent("/api/generate-tryon-image", "error", error?.message || String(error));
    console.error("AI image tryon generation failed:", error);
    res.status(200).json({
      success: false,
      error: error?.message || "Gemini image try-on failed"
    });
  }
});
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
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (error) {
    logAiEvent("/api/regenerate-tryon-alternative", "error", error?.message || String(error));
    console.error("AI alternative regeneration failed:", error);
    res.status(200).json({
      success: false,
      error: error?.message || "Gemini alternative regeneration failed"
    });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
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
//# sourceMappingURL=server.mjs.map
