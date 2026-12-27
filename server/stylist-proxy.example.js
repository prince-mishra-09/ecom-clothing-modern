/**
 * Deployment example for serverless / Express hosting (Vercel, Render, Node, etc.).
 * Set GEMINI_API_KEY and optional GEMINI_MODEL in your host's server environment variables.
 * Never expose GEMINI_API_KEY in frontend code or VITE_* variables.
 */
export { handleStylistRequest as default, handleStylistRequest } from './stylistHandler.js';
