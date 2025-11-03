// List available Gemini models
const https = require('https');

const apiKey = 'AIzaSyCfKb1909eORB1ZtMoOA7GzBOKXmIFc4P0';
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

console.log('🔵 Listing available Gemini models...');

https.get(url, (res) => {
  let responseData = '';

  res.on('data', (chunk) => {
    responseData += chunk;
  });

  res.on('end', () => {
    console.log('Status:', res.statusCode);

    if (res.statusCode === 200) {
      const data = JSON.parse(responseData);
      console.log('\n✅ Available models:');
      data.models.forEach(model => {
        console.log(`\n- ${model.name}`);
        console.log(`  Display Name: ${model.displayName}`);
        console.log(`  Description: ${model.description}`);
        console.log(`  Supported Methods: ${model.supportedGenerationMethods?.join(', ')}`);
      });
    } else {
      console.log('❌ FAILED');
      console.log('Response:', responseData);
    }
  });
}).on('error', (error) => {
  console.error('❌ ERROR:', error.message);
});
