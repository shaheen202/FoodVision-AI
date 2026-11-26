import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { exec } from "child_process";

const PORT = Number(process.env.PORT || 3000);
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

async function startServer() {
  const app = express();
  
  // Increase payload limit to handle high-res base64 image uploads
  app.use(express.json({ limit: "25mb" }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "FoodVision AI" });
  });

  // Food Image Analysis Route
  app.post("/api/analyze-food", async (req, res) => {
    try {
      const { image } = req.body;
      if (!image) {
        return res.status(400).json({ error: "Image data or URL is required." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY environment variable is missing." });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      let mimeType = "image/jpeg";
      let base64Data = "";

      if (image.startsWith("data:")) {
        const matches = image.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
        if (matches) {
          mimeType = matches[1];
          base64Data = matches[2];
        } else {
          return res.status(400).json({ error: "Invalid base64 image format." });
        }
      } else if (image.startsWith("http://") || image.startsWith("https://")) {
        // Fetch external image (e.g. Unsplash sample)
        const fetchRes = await fetch(image);
        if (!fetchRes.ok) {
          return res.status(400).json({ error: "Failed to fetch image from URL." });
        }
        const arrayBuffer = await fetchRes.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        mimeType = fetchRes.headers.get("content-type") || "image/jpeg";
        base64Data = buffer.toString("base64");
      } else {
        base64Data = image;
      }

      const imagePart = {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      };

      const systemPrompt = `You are FoodVision AI, a world-class nutritionist, food safety inspector, and master chef with expert knowledge in global, Indian, desserts, street food, and healthy home-cooked meals.
Analyze the provided food image thoroughly. Identify the food item, assess its freshness vs decay/spoiling status, calculate detailed macronutrients, generate health recommendations, and provide an authentic step-by-step recipe.

You MUST respond strictly with valid JSON conforming to the requested schema. Do not include markdown code block syntax or extra text outside the JSON object.`;

      const generateWithRetry = async (request, retries = 3) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await ai.models.generateContent(request);
    } catch (error) {
      const status = error?.status || error?.code;

      if (status === 503 && attempt < retries) {
        console.log(`Gemini temporarily unavailable. Retrying (${attempt}/${retries})...`);
        await new Promise(resolve => setTimeout(resolve, attempt * 3000));
      } else {
        throw error;
      }
    }
  }
};
const response = await generateWithRetry({
        model: GEMINI_MODEL,
        contents: {
          parts: [
            imagePart,
            {
              text: "Analyze this food image and provide food identification, fresh/spoiled detection, confidence rating, macronutrient breakdown, health advice, and authentic recipe in JSON format.",
            },
          ],
        },
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              foodName: { type: "string", description: "Name of the dish or food item" },
              category: { type: "string", description: "Food category, e.g., Indian Main, South Indian, Desserts, Fruit/Veggies, Fast Food, Healthy Salad, Bakery, Beverage, etc." },
              detectedItems: {
                type: "array",
                items: { type: "string" },
                description: "List of visible items, garnishes, or ingredients",
              },
              freshness: {
                type: "object",
                properties: {
                  status: { type: "string", description: "Fresh, Consume Soon, or Spoiled" },
                  confidence: { type: "integer", description: "AI confidence percentage between 0 and 100" },
                  signs: {
                    type: "array",
                    items: { type: "string" },
                    description: "Visual signs supporting freshness assessment (color, texture, gloss, moisture, browning, mold)",
                  },
                  shelfLifeRecommendation: { type: "string", description: "Storage tips and estimated safe shelf life remaining" },
                },
                required: ["status", "confidence", "signs", "shelfLifeRecommendation"],
              },
              nutritionPerServing: {
                type: "object",
                properties: {
                  servingSize: { type: "string", description: "e.g. 1 bowl (~250g) or 1 serving" },
                  calories: { type: "integer", description: "Estimated calories in kcal" },
                  proteinGrams: { type: "integer", description: "Protein in grams" },
                  carbsGrams: { type: "integer", description: "Carbohydrates in grams" },
                  fatGrams: { type: "integer", description: "Fat in grams" },
                  fiberGrams: { type: "integer", description: "Dietary fiber in grams" },
                  sugarGrams: { type: "integer", description: "Sugar in grams" },
                  sodiumMg: { type: "integer", description: "Sodium in milligrams" },
                },
                required: ["servingSize", "calories", "proteinGrams", "carbsGrams", "fatGrams", "fiberGrams", "sugarGrams", "sodiumMg"],
              },
              glycemicIndex: { type: "string", description: "Low, Medium, or High" },
              healthEngine: {
                type: "object",
                properties: {
                  overallRating: { type: "string", description: "Health score or assessment summary" },
                  dietaryTags: {
                    type: "array",
                    items: { type: "string" },
                    description: "Tags like Vegetarian, High Protein, High Fiber, High Fat, Low Carb, Dairy, Dessert, etc.",
                  },
                  healthBenefits: {
                    type: "array",
                    items: { type: "string" },
                    description: "Key health benefits of ingredients present",
                  },
                  cautionNotes: {
                    type: "array",
                    items: { type: "string" },
                    description: "Nuanced health cautions (e.g. high sugar, sodium, refined oils, allergen)",
                  },
                  smartTweaks: {
                    type: "array",
                    items: { type: "string" },
                    description: "Pro tips to modify the recipe or portion for better health/fitness outcomes",
                  },
                },
                required: ["overallRating", "dietaryTags", "healthBenefits", "cautionNotes", "smartTweaks"],
              },
              generatedRecipe: {
                type: "object",
                properties: {
                  title: { type: "string", description: "Name of the step-by-step recipe" },
                  prepTimeMinutes: { type: "integer", description: "Preparation time in minutes" },
                  cookTimeMinutes: { type: "integer", description: "Cooking time in minutes" },
                  servings: { type: "integer", description: "Number of servings" },
                  difficulty: { type: "string", description: "Easy, Medium, or Advanced" },
                  ingredients: {
                    type: "array",
                    items: { type: "string" },
                    description: "List of ingredients with quantities",
                  },
                  steps: {
                    type: "array",
                    items: { type: "string" },
                    description: "Numbered step-by-step cooking instructions",
                  },
                },
                required: ["title", "prepTimeMinutes", "cookTimeMinutes", "servings", "difficulty", "ingredients", "steps"],
              },
            },
            required: [
              "foodName",
              "category",
              "detectedItems",
              "freshness",
              "nutritionPerServing",
              "glycemicIndex",
              "healthEngine",
              "generatedRecipe",
            ],
          },
        },
      });

      const text = response.text || "";
      let cleanJson = text.trim();
      if (cleanJson.startsWith("```json")) {
        cleanJson = cleanJson.replace(/^```json/, "").replace(/```$/, "").trim();
      } else if (cleanJson.startsWith("```")) {
        cleanJson = cleanJson.replace(/^```/, "").replace(/```$/, "").trim();
      }

      const resultData = JSON.parse(cleanJson);
      return res.json(resultData);
    } catch (error) {
      console.error("Error in /api/analyze-food:", error);
      return res.status(500).json({
        error: "Failed to analyze food image. Please ensure the image is clear and try again.",
        details: error?.message || String(error),
      });
    }
  });

  // Custom Recipe Variant Generator Route
  app.post("/api/recipe-variant", async (req, res) => {
    try {
      const { foodName, variantType } = req.body; // e.g. "Air Fryer Version", "High Protein", "Vegan", "Low Calorie"
      if (!foodName || !variantType) {
        return res.status(400).json({ error: "foodName and variantType are required." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY is missing." });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Generate a custom ${variantType} recipe variant for "${foodName}". Provide JSON format with title, prepTimeMinutes, cookTimeMinutes, servings, difficulty, ingredients (array of strings), and steps (array of strings).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              title: { type: "string" },
              prepTimeMinutes: { type: "integer" },
              cookTimeMinutes: { type: "integer" },
              servings: { type: "integer" },
              difficulty: { type: "string" },
              ingredients: { type: "array", items: { type: "string" } },
              steps: { type: "array", items: { type: "string" } },
            },
            required: ["title", "prepTimeMinutes", "cookTimeMinutes", "servings", "difficulty", "ingredients", "steps"],
          },
        },
      });

      const cleanJson = (response.text || "").replace(/```json/g, "").replace(/```/g, "").trim();
      const recipeData = JSON.parse(cleanJson);
      return res.json(recipeData);
    } catch (err) {
      console.error("Error generating recipe variant:", err);
      return res.status(500).json({ error: "Failed to generate recipe variant." });
    }
  });

  // Vite Middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const url = `http://localhost:${PORT}`;

console.log(`FoodVision AI running at ${url}`);

exec(`start "" "${url}"`);

app.listen(PORT, "0.0.0.0", () => {
    const url = `http://localhost:${PORT}`;

    console.log(`FoodVision AI running at ${url}`);

    exec(`start "" "${url}"`);
});
}
startServer();
