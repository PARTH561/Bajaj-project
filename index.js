const express = require('express');
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const app = express();
app.use(express.json());

const CHITKARA_EMAIL = process.env.EMAIL || "parth1091.be23@chitkara.edu.in";
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper: Prime Check
const isPrime = (num) => {
    if (num < 2) return false;
    for (let i = 2; i <= Math.sqrt(num); i++) {
        if (num % i === 0) return false;
    }
    return true;
};

// Helper: GCD and LCM
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const getLCM = (arr) => arr.reduce((acc, val) => (acc * val) / gcd(acc, val));
const getHCF = (arr) => arr.reduce((acc, val) => gcd(acc, val));

// GET /health [cite: 23, 94]
app.get('/health', (req, res) => {
    res.status(200).json({
        is_success: true,
        official_email: CHITKARA_EMAIL
    });
});

// GET / - Root route
app.get('/', (req, res) => {
    res.status(200).json({
        message: "Server is running!",
        endpoints: {
            health: "/health",
            bfhl: "/bfhl (POST)"
        }
    });
});

// POST /bfhl [cite: 22, 30]
app.post('/bfhl', async (req, res) => {
    try {
        const body = req.body;
        let resultData;

        // Logic Mapping [cite: 34]
        if (body.fibonacci !== undefined) {
            const n = parseInt(body.fibonacci);
            let series = [0, 1];
            for (let i = 2; i < n; i++) series.push(series[i - 1] + series[i - 2]);
            resultData = series.slice(0, n);
        } 
        else if (body.prime) {
            resultData = body.prime.filter(num => isPrime(num));
        } 
        else if (body.lcm) {
            resultData = getLCM(body.lcm);
        } 
        else if (body.hcf) {
            resultData = getHCF(body.hcf);
        } 
        else if (body.AI) {
            const model = genAI.getGenerativeModel({ model: "gemini-pro" });
            const prompt = `${body.AI} Respond with exactly one word.`;
            const result = await model.generateContent(prompt);
            resultData = result.response.text().trim().replace(/[^\w]/g, '');
        } 
        else {
            return res.status(400).json({ is_success: false, message: "Invalid key" });
        }

        // Mandatory Response Structure [cite: 35, 39, 40, 41]
        res.status(200).json({
            is_success: true,
            official_email: CHITKARA_EMAIL,
            data: resultData
        });

    } catch (error) {
        res.status(500).json({ is_success: false, error: error.message });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));