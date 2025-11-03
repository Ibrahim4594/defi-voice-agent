// Test Gemini API with direct REST call
const https = require('https');

const apiKey = 'AIzaSyCfKb1909eORB1ZtMoOA7GzBOKXmIFc4P0';

// Try v1 API instead of v1beta
const url = `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${apiKey}`;

const data = JSON.stringify({
  contents: [{
    parts: [{
      text: 'Say hello in JSON format with a "message" field'
    }]
  }]
});

const urlObj = new URL(url);

const options = {
  hostname: urlObj.hostname,
  path: urlObj.pathname + urlObj.search,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

console.log('🔵 Testing Gemini API with v1...');
console.log('URL:', url.replace(apiKey, 'KEY...'));

const req = https.request(options, (res) => {
  let responseData = '';

  res.on('data', (chunk) => {
    responseData += chunk;
  });

  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Response:', responseData);

    if (res.statusCode === 200) {
      console.log('✅ SUCCESS!');
    } else {
      console.log('❌ FAILED');
    }
  });
});

req.on('error', (error) => {
  console.error('❌ ERROR:', error.message);
});

req.write(data);
req.end();
