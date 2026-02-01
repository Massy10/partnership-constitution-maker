/* eslint-env node */
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from 'fs';

const genAI = new GoogleGenerativeAI("AIzaSyC0KfZ_k6q4TmYWqTzajcm1GC7CQZX5hAU");

async function log(msg) {
    console.log(msg);
    try {
        fs.appendFileSync('test_results_internal.txt', msg + '\n');
    } catch (e) {
        console.error("Log failed", e);
    }
}

async function test(modelName) {
    try {
        process.stdout.write(`Testing ${modelName}... `);
        const model = genAI.getGenerativeModel({ model: modelName });
        const res = await model.generateContent("Hello");
        await log(`SUCCESS: ${modelName}`);
        return true;
    } catch (e) {
        let msg = e.message || "Unknown error";
        if (msg.includes("404")) msg = "404 Not Found";
        else if (msg.includes("403")) msg = "403 Forbidden";
        else msg = msg.substring(0, 100);

        await log(`FAILED: ${modelName} -> ${msg}`);
        return false;
    }
}

async function run() {
    const models = [
        "gemini-1.5-flash",
        "gemini-1.5-flash-001",
        "gemini-1.5-flash-latest",
        "gemini-1.5-pro",
        "gemini-1.5-pro-latest",
        "gemini-pro",
        "gemini-1.0-pro"
    ];

    // Clear previous log
    fs.writeFileSync('test_results_internal.txt', '--- START TEST ---\n');

    for (const m of models) {
        await test(m);
    }
}

run();
