/* eslint-env node */
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI("AIzaSyC0KfZ_k6q4TmYWqTzajcm1GC7CQZX5hAU");

import fs from 'fs';

async function log(msg) {
    console.log(msg);
    fs.appendFileSync('test_results_internal.txt', msg + '\n');
}

async function test(modelName) {
    try {
        process.stdout.write(`Testing ${modelName}... `);
        const model = genAI.getGenerativeModel({ model: modelName });
        const res = await model.generateContent("Hello");
        await log(`SUCCESS: ${modelName}`);
        return true;
    } catch (e) {
        const err = e.message ? e.message.substring(0, 100) : "Unknown error";
        await log(`FAILED: ${modelName} -> ${err}`);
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

    for (const m of models) {
        await test(m);
    }
}

run();
