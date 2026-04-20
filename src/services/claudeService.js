const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

function buildPrompt(data) {
  return `I am a farmer in India growing ${data.crop} at the ${data.stage} stage.

Current weather conditions: ${data.weatherCondition}
Spread pattern observed: ${data.spreadPattern}

Symptoms I am observing:
${data.symptoms.map(s => `- ${s}`).join('\n')}

${data.additionalDesc ? `Additional description: ${data.additionalDesc}` : ''}

Please provide a structured diagnosis in the following format:

**🔬 Disease/Condition Identified:**
[Name of the disease or condition]

**⚠️ Severity Level:**
[High / Medium / Low]

**📋 Root Cause:**
[Explanation of why this is happening]

**🔍 How This Was Diagnosed:**
[Key symptoms that point to this diagnosis]

**🚨 Immediate Actions (Do These Today):**
1. [Action 1]
2. [Action 2]
3. [Action 3]

**💊 Treatment Recommendations:**
[Specific pesticide/fungicide names with dosage if applicable]

**🛡️ Prevention Tips for Next Season:**
[2-3 preventive measures]

**🏥 When to Seek Expert Help:**
[When the farmer should contact their local KVK or agricultural officer]`;
}

export async function streamDiagnosis(promptData, onChunk) {
  const systemPrompt = `You are an expert agricultural plant pathologist and crop advisor helping farmers in India. 
You have deep knowledge of Indian crops, local diseases, pests, and treatment options available in Indian markets.
Give practical, actionable advice that a small-scale farmer can follow.
Always mention locally available treatments and pesticides.
Be empathetic and supportive in your tone.`;

  const userPrompt = buildPrompt(promptData);

  // If no API key, return a demo response
  if (!API_KEY) {
    const demoResponse = generateDemoResponse(promptData);
    let current = '';
    for (let i = 0; i < demoResponse.length; i += 3) {
      current += demoResponse.slice(i, i + 3);
      onChunk(current);
      await new Promise(r => setTimeout(r, 15));
    }
    return demoResponse;
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      stream: true,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const lines = decoder.decode(value, { stream: true }).split('\n');
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const json = JSON.parse(line.slice(6));
          if (json.type === 'content_block_delta' && json.delta?.text) {
            fullText += json.delta.text;
            onChunk(fullText);
          }
        } catch (_) { /* skip non-JSON lines */ }
      }
    }
  }

  return fullText;
}

function generateDemoResponse(data) {
  return `**🔬 Disease/Condition Identified:**
Late Blight (Phytophthora infestans)

**⚠️ Severity Level:**
Medium

**📋 Root Cause:**
Late blight is caused by the oomycete pathogen *Phytophthora infestans*. The ${data.weatherCondition} weather conditions combined with the ${data.stage} growth stage have created ideal conditions for this pathogen to thrive. High humidity and moderate temperatures (15-25°C) favor rapid spread.

**🔍 How This Was Diagnosed:**
The combination of symptoms you described — ${data.symptoms.join(', ')} — is characteristic of late blight. These symptoms typically appear on leaves first and can spread rapidly to stems and fruit under favorable conditions.

**🚨 Immediate Actions (Do These Today):**
1. Remove and destroy all visibly infected plant parts — do NOT compost them
2. Ensure proper spacing between plants for air circulation
3. Avoid overhead irrigation; water at the base of plants only

**💊 Treatment Recommendations:**
- Apply Mancozeb 75% WP at 2.5g per liter of water as protective spray
- For curative action, use Metalaxyl + Mancozeb (Ridomil Gold) at 2g per liter
- Spray Copper Oxychloride 50% WP at 3g per liter as an alternative
- Repeat spraying every 7-10 days if weather remains humid

**🛡️ Prevention Tips for Next Season:**
- Use certified disease-free seeds/seedlings
- Practice crop rotation — avoid planting the same crop family for 2-3 seasons
- Apply preventive fungicide spray before monsoon season begins

**🏥 When to Seek Expert Help:**
If the ${data.spreadPattern} spread pattern extends to more than 30% of your field, or if the disease does not respond to treatment within 2 weeks, contact your nearest KVK (Krishi Vigyan Kendra) or District Agricultural Officer immediately for on-site assessment.`;
}

export function parseDiagnosisResult(text) {
  const diseaseMatch = text.match(/Disease\/Condition Identified:\*?\*?\s*\n?(.*?)(?:\n\n|\n\*)/s);
  const severityMatch = text.match(/Severity Level:\*?\*?\s*\n?(.*?)(?:\n\n|\n\*)/s);

  return {
    diseaseIdentified: diseaseMatch ? diseaseMatch[1].trim() : 'Analysis Complete',
    severityLevel: severityMatch ? severityMatch[1].trim().replace(/\*/g, '') : 'Medium',
  };
}

// ── Learn Hub AI Content Generation ──

export async function streamLearnContent(topic, onChunk) {
  const systemPrompt = `You are an expert agricultural educator helping Indian farmers learn new techniques and knowledge.
Give practical, detailed, and easy-to-understand explanations. Use bullet points and bold headers.
Focus on techniques applicable in India. Include specific product names, dosages, or measurements where relevant.
Keep the response between 300-500 words.`;

  const userPrompt = `Write a detailed, practical guide for Indian farmers about: "${topic}". 
Include actionable tips, best practices, and any relevant government schemes or subsidies.`;

  if (!API_KEY) {
    const demoResponse = generateLearnDemoResponse(topic);
    let current = '';
    for (let i = 0; i < demoResponse.length; i += 3) {
      current += demoResponse.slice(i, i + 3);
      onChunk(current);
      await new Promise(r => setTimeout(r, 12));
    }
    return demoResponse;
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      stream: true,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const lines = decoder.decode(value, { stream: true }).split('\n');
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const json = JSON.parse(line.slice(6));
          if (json.type === 'content_block_delta' && json.delta?.text) {
            fullText += json.delta.text;
            onChunk(fullText);
          }
        } catch (_) {}
      }
    }
  }

  return fullText;
}

function generateLearnDemoResponse(topic) {
  return `**📚 Complete Guide: ${topic}**

**🌾 Overview:**
${topic} is an important aspect of modern Indian agriculture. Understanding and implementing the right techniques can significantly improve your farm's productivity and profitability.

**✅ Key Benefits:**
- Increases crop yield by 15-30%
- Reduces input costs over time
- Improves soil health and sustainability
- Better market price for quality produce

**🔧 Step-by-Step Implementation:**

1. **Preparation Phase**
   - Assess your current soil condition and get it tested at your nearest soil testing lab (₹50-100 per sample)
   - Plan your implementation based on the current season and available resources
   - Connect with your local KVK for personalized guidance

2. **Execution Phase**
   - Start with a small pilot area (0.5 - 1 acre) before scaling up
   - Maintain proper records of inputs, costs, and observations
   - Follow recommended dosages and timings precisely

3. **Monitoring & Optimization**
   - Track results weekly and compare with your traditional methods
   - Adjust techniques based on your specific soil type and climate
   - Connect with experienced farmers in your area for practical tips

**💰 Government Support Available:**
- **PM-KISAN**: ₹6,000/year for all farmer families
- **Soil Health Card Scheme**: Free soil testing and recommendations
- **PMKSY**: Subsidies up to 55% on micro-irrigation equipment
- Contact your local agriculture officer for state-specific subsidies

**📞 Where to Get Help:**
- Your nearest KVK (Krishi Vigyan Kendra) — free consultations
- IARI helpline: 1800-180-1551
- Kisan Call Centre: 1800-180-1551 (toll-free)
- AgriConnect community — connect with experienced farmers!

**💡 Pro Tips from Experienced Farmers:**
- Always start small and scale gradually
- Join local farmer producer organizations (FPOs) for better market access
- Keep a farm diary — it helps with planning and government loan applications
- Share your learnings with fellow farmers to strengthen the community`;
}

