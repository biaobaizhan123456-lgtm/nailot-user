<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/4ef0a3d8-8bc7-4779-bda5-71d1b3e9d322

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the Gemini config in [.env.local](.env.local):
   `GEMINI_API_KEY="your-google-ai-studio-key"`
   `GEMINI_MODEL="gemini-2.5-flash"`
   `GEMINI_IMAGE_MODEL="gemini-2.5-flash-image"`
3. Run the app:
   `npm run dev`
