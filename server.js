const express = require("express");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Load environment variables from .env file
dotenv.config();

const app = express();
// Middleware to parse incoming JSON requests
app.use(express.json());
// Serve static files from the 'public' directory
app.use(express.static("public"));
// Set EJS as the view engine for rendering HTML
app.set("view engine", "ejs");

// ----------------------------------------------------
// 1. Gemini Client Initialization
// ----------------------------------------------------
// Ensure GEMINI_API_KEY is set in your .env file
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("GEMINI_API_KEY not found in .env file.");
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);
// FIX: Changed the model name from "gemini-1.5-flash" to the currently supported "gemini-2.5-flash"
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// ----------------------------------------------------
// 2. Chat Route
// ----------------------------------------------------
app.post("/ask", async (req, res) => {
    try {
        const userMessage = req.body.message;

        // Combine the system instruction (persona) and the user's question.
        // The instruction is to act as a multilingual farmer assistant.
        const fullPrompt =
            "You are a multilingual farmer assistant. Answer in SAME language as user. Here is the question: " +
            userMessage;

        // Use the simplified API call: passing the prompt string directly.
        const result = await model.generateContent(fullPrompt);

        // The generated text is directly accessible on result.response.text
        const reply = result.response.text;
        
        res.json({ reply });
    } catch (error) {
        // Log the full technical error to the server console for debugging
        console.error("GEMINI API ERROR:", error.message || error);
        
        // Provide a generic, friendly error message to the user, hiding technical details.
        const userFriendlyMessage = "I apologize, but I couldn't process your request right now. Please try asking again in a moment!";
        
        res.status(500).json({ reply: userFriendlyMessage });
    }
});

// ----------------------------------------------------
// 3. Root Route
// ----------------------------------------------------
app.get("/", (req, res) => {
    // Renders the 'index.ejs' file (which should contain your frontend)
    res.render("index");
});

// ----------------------------------------------------
// 4. Server Start
// ----------------------------------------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running → http://localhost:${PORT}`));