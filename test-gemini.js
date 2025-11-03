// Test Gemini API key
const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = 'AIzaSyCfKb1909eORB1ZtMoOA7GzBOKXmIFc4P0';
const genAI = new GoogleGenerativeAI(apiKey);

async function testGemini() {
  const modelsToTry = [
    'gemini-2.5-flash'
  ];

  for (const modelName of modelsToTry) {
    try {
      console.log(`\n🔵 Testing model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });

      const prompt = 'Say hello in JSON format with a "message" field';

      console.log('🟢 Sending request...');
      const result = await model.generateContent(prompt);
      const response = result.response;
      const text = response.text();

      console.log(`✅ SUCCESS with ${modelName}!`);
      console.log('Response:', text);
      return; // Exit on success
    } catch (error) {
      console.error(`❌ Failed with ${modelName}:`, error.message);
    }
  }

  console.error('\n❌ All models failed!');
}

testGemini();
