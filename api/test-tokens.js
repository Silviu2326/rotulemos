/**
 * API Test: Verificar tokens de Ideogram
 * GET /api/test-tokens
 * 
 * Prueba ambos tokens y muestra cuál funciona
 */

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Type', 'application/json');
  
  const tokens = [
    { name: 'Token 1 (Qstak...)', value: 'QstakN4BKkV6dwRVvhPaxTeRWl7LJ_CT-GtGa_dJXgK4taryiUqy8c58MJscBH2Qfznea9EKMc5jOZHae75E_Q' },
    { name: 'Token 2 (nc7PL...)', value: 'nc7PLRpm3KzbNQF1R3LmTdlW3bePytH6GPC-hdVs7Vii3DEzgIqJ-uEhQHMMu6NTa0JQw4LnrWUgQ_SreDHHrg' }
  ];
  
  const resultados = [];
  
  for (const token of tokens) {
    console.log(`[TEST] Probando ${token.name}...`);
    
    try {
      const response = await fetch('https://api.ideogram.ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Api-Key': token.value
        },
        body: JSON.stringify({
          image_request: {
            prompt: 'test',
            model: 'V_2',
            aspect_ratio: 'ASPECT_16_9',
            magic_prompt_option: 'OFF',
            num_images: 1
          }
        })
      });
      
      const status = response.status;
      
      if (status === 200) {
        console.log(`[TEST] ✅ ${token.name} FUNCIONA`);
        resultados.push({
          nombre: token.name,
          token: token.value.substring(0, 20) + '...',
          status: status,
          valido: true
        });
      } else {
        const errorText = await response.text();
        console.log(`[TEST] ❌ ${token.name} FALLÓ: ${status}`);
        resultados.push({
          nombre: token.name,
          token: token.value.substring(0, 20) + '...',
          status: status,
          valido: false,
          error: errorText.substring(0, 100)
        });
      }
    } catch (error) {
      console.log(`[TEST] ❌ ${token.name} ERROR: ${error.message}`);
      resultados.push({
        nombre: token.name,
        token: token.value.substring(0, 20) + '...',
        status: 'ERROR',
        valido: false,
        error: error.message
      });
    }
  }
  
  // Verificar si hay token en ENV
  const envToken = process.env.IDEOGRAM_API_KEY;
  console.log(`[TEST] Token en ENV: ${envToken ? 'SÍ - ' + envToken.substring(0, 15) + '...' : 'NO'}`);
  
  return res.status(200).json({
    success: true,
    mensaje: 'Resultados de prueba de tokens',
    tokensProbados: resultados.length,
    tokensValidos: resultados.filter(t => t.valido).length,
    hayTokenEnEnv: !!envToken,
    envTokenPreview: envToken ? envToken.substring(0, 15) + '...' : null,
    resultados: resultados
  });
}
