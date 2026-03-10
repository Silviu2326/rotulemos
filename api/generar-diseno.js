/**
 * API: Generar Diseño con IA (Ideogram)
 * POST /api/generar-diseno
 * 
 * Genera diseños de rótulos, lonas, pancartas, etc. usando Ideogram AI
 * 
 * FIX: Ahora lee apiKey del body enviado desde el frontend
 */

// Prompts optimizados por categoría para mejores resultados
const CATEGORY_PROMPTS = {
  'lonas-pancartas': {
    base: 'large format vinyl banner, outdoor advertising banner',
    style: 'bold promotional design, high visibility, commercial banner',
    format: 'wide horizontal banner, weather-resistant outdoor sign',
    aspectRatio: 'ASPECT_16_9'
  },
  'rotulos': {
    base: 'professional storefront signage, business facade sign',
    style: 'clean commercial design, high contrast readable text, illuminated sign look',
    format: 'rectangular mounted sign, professional business signage',
    aspectRatio: 'ASPECT_16_9'
  },
  'letras-neon': {
    base: 'neon sign with glowing letters, LED neon flex sign',
    style: 'vibrant neon glow effect, night ambiance, colorful illumination',
    format: 'neon tube lettering, dark background with bright glow',
    aspectRatio: 'ASPECT_16_9'
  },
  'letras-corporeas': {
    base: '3D dimensional letters, raised channel letters sign',
    style: 'three-dimensional corporate lettering with depth and shadows',
    format: '3D mounted letters on building facade, professional corporate sign',
    aspectRatio: 'ASPECT_16_9'
  },
  'rigidos-impresos': {
    base: 'rigid printed sign board, PVC forex printed panel',
    style: 'flat print UV quality, crisp graphics, professional finish',
    format: 'rectangular rigid panel sign, clean edges',
    aspectRatio: 'ASPECT_4_3'
  },
  'vinilos': {
    base: 'vinyl decal design, adhesive vinyl graphics',
    style: 'clean cut vinyl, window decal, vehicle wrap style',
    format: 'vinyl sticker design, can work on transparent or solid',
    aspectRatio: 'ASPECT_16_9'
  },
  'roll-up': {
    base: 'roll-up banner stand, retractable exhibition banner',
    style: 'trade show professional design, corporate exhibition display',
    format: 'tall vertical banner, portable display stand',
    aspectRatio: 'ASPECT_9_16'
  },
  'photocall': {
    base: 'photo backdrop, step and repeat banner, press wall',
    style: 'event photography backdrop with repeating logo pattern',
    format: 'large backdrop for events, tiled branding design',
    aspectRatio: 'ASPECT_1_1'
  },
  'banderola-farolas': {
    base: 'street pole banner, lamppost double-sided banner',
    style: 'urban street advertising, municipal banner style',
    format: 'vertical double banner for street poles',
    aspectRatio: 'ASPECT_9_16'
  },
  'carteles-inmobiliaria': {
    base: 'real estate sign, property for sale signboard',
    style: 'professional real estate listing sign with contact info',
    format: 'standard real estate sign format, easy to read',
    aspectRatio: 'ASPECT_4_3'
  },
  'mupis': {
    base: 'MUPI advertisement, bus shelter poster, city light display',
    style: 'urban advertising poster, illuminated display design',
    format: 'vertical city advertising format, backlit poster',
    aspectRatio: 'ASPECT_9_16'
  },
  'fly-banner': {
    base: 'feather flag banner, teardrop flying banner',
    style: 'outdoor promotional flag, wind-resistant banner',
    format: 'curved feather or teardrop shape flag design',
    aspectRatio: 'ASPECT_9_16'
  }
};

// Mapeo de estilos a modificadores de prompt
const STYLE_MODIFIERS = {
  'moderno': 'modern minimalist design, clean lines, contemporary style',
  'clasico': 'classic elegant design, traditional style, timeless look',
  'llamativo': 'eye-catching bold design, vibrant colors, attention-grabbing',
  'corporativo': 'professional corporate style, business formal, serious tone',
  'creativo': 'creative artistic design, unique original style, imaginative',
  'elegante': 'sophisticated elegant design, luxury feel, premium look',
  'juvenil': 'youthful energetic design, dynamic modern, fresh style'
};

/**
 * Construye el prompt optimizado para Ideogram
 */
function buildPrompt(categoria, negocio, descripcion, colores, textoAdicional, estilo) {
  const categoryData = CATEGORY_PROMPTS[categoria] || CATEGORY_PROMPTS['lonas-pancartas'];
  const styleModifier = STYLE_MODIFIERS[estilo] || STYLE_MODIFIERS['moderno'];
  
  let prompt = `Create a ${categoryData.base} for a business called "${negocio || 'Business Name'}". `;
  
  // Añadir descripción del cliente
  if (descripcion) {
    prompt += `The design should feature: ${descripcion}. `;
  }
  
  // Estilo de la categoría
  prompt += `Style: ${categoryData.style}. `;
  
  // Estilo visual elegido
  prompt += `Visual approach: ${styleModifier}. `;
  
  // Colores
  if (colores) {
    prompt += `Color palette: ${colores}. `;
  }
  
  // Texto adicional (teléfono, eslogan, etc.)
  if (textoAdicional) {
    prompt += `Include this text clearly visible: "${textoAdicional}". `;
  }
  
  // Formato
  prompt += `Format: ${categoryData.format}. `;
  
  // Calidad y finalización
  prompt += `High quality professional commercial design, print-ready resolution, Spanish market style. The text must be perfectly legible and spelled correctly.`;
  
  return prompt;
}

/**
 * Handler principal de la API
 */
export default async function handler(req, res) {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return res.status(200).end();
  }
  
  // Solo POST
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido. Usa POST.' 
    });
  }
  
  try {
    // DEBUG: Log del body completo recibido
    console.log('[DEBUG] Body recibido:', JSON.stringify(req.body, null, 2));
    
    const {
      apiKey, // FIX: API Key enviada desde el frontend
      categoria,
      negocio,
      descripcion,
      colores,
      textoAdicional,
      estilo = 'moderno'
    } = req.body;
    
    // DEBUG: Log específico del apiKey
    console.log('[DEBUG] apiKey del body:', apiKey ? `Presente (${apiKey.substring(0, 10)}...)` : 'NO PRESENTE');
    console.log('[DEBUG] process.env.IDEOGRAM_API_KEY:', process.env.IDEOGRAM_API_KEY ? `Presente (${process.env.IDEOGRAM_API_KEY.substring(0, 10)}...)` : 'NO PRESENTE');
    
    // FIX: Usar API key del body o de variables de entorno (fallback)
    const IDEOGRAM_API_KEY = apiKey || process.env.IDEOGRAM_API_KEY;
    
    // DEBUG: Log del token que se va a usar
    console.log('[DEBUG] Token a usar:', IDEOGRAM_API_KEY ? `${IDEOGRAM_API_KEY.substring(0, 15)}...` : 'NINGUNO');
    console.log('[DEBUG] Fuente del token:', apiKey ? 'BODY (frontend)' : process.env.IDEOGRAM_API_KEY ? 'ENV (server)' : 'NINGUNA');
    
    if (!IDEOGRAM_API_KEY) {
      console.error('[ERROR] No hay API key disponible');
      return res.status(500).json({
        success: false,
        error: 'No se ha configurado la API key de Ideogram'
      });
    }
    
    // Validaciones
    if (!categoria) {
      return res.status(400).json({
        success: false,
        error: 'Debes seleccionar una categoría de producto'
      });
    }
    
    if (!negocio && !descripcion) {
      return res.status(400).json({
        success: false,
        error: 'Debes proporcionar el nombre del negocio o una descripción'
      });
    }
    
    // Obtener datos de la categoría
    const categoryData = CATEGORY_PROMPTS[categoria] || CATEGORY_PROMPTS['lonas-pancartas'];
    
    // Construir prompt
    const prompt = buildPrompt(categoria, negocio, descripcion, colores, textoAdicional, estilo);
    
    console.log('[Ideogram] Generando diseño...');
    console.log('[Ideogram] Categoría:', categoria);
    console.log('[Ideogram] Prompt:', prompt.substring(0, 200) + '...');
    
    // DEBUG: Log antes de llamar a Ideogram
    console.log('[DEBUG] Enviando petición a Ideogram con token:', IDEOGRAM_API_KEY.substring(0, 20) + '...');
    
    // FIX: Llamar a Ideogram API usando el token del body o env
    const ideogramResponse = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: {
        'Api-Key': IDEOGRAM_API_KEY, // Usando la constante que lee del body
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image_request: {
          prompt: prompt,
          aspect_ratio: categoryData.aspectRatio,
          model: 'V_2',
          magic_prompt_option: 'AUTO',
          style_type: 'DESIGN',
          num_images: 2 // Generar 2 variantes
        }
      }),
    });
    
    // Verificar respuesta
    if (!ideogramResponse.ok) {
      const errorText = await ideogramResponse.text();
      console.error('[Ideogram] Error:', ideogramResponse.status, errorText);
      
      return res.status(500).json({
        success: false,
        error: 'Error al generar el diseño con IA',
        details: `Status: ${ideogramResponse.status}`
      });
    }
    
    const data = await ideogramResponse.json();
    
    console.log('[Ideogram] Respuesta recibida, procesando imágenes...');
    
    // Extraer imágenes generadas
    const imagenes = (data.data || []).map((item, index) => ({
      id: `diseno_${Date.now()}_${index}`,
      url: item.url,
      prompt: item.prompt || prompt,
      resolucion: item.resolution || '1024x1024',
      seguro: item.is_image_safe !== false
    }));
    
    if (imagenes.length === 0) {
      return res.status(500).json({
        success: false,
        error: 'No se pudieron generar imágenes. Intenta con otra descripción.'
      });
    }
    
    console.log('[Ideogram] ✅ Generadas', imagenes.length, 'imágenes');
    
    // Respuesta exitosa
    return res.status(200).json({
      success: true,
      mensaje: '⚠️ IMPORTANTE: Este diseño es REFERENCIAL y sirve como inspiración. Nuestro equipo de diseñadores profesionales creará tu diseño final de alta calidad listo para imprimir.',
      categoria: categoria,
      imagenes: imagenes,
      metadata: {
        promptUsado: prompt.substring(0, 100) + '...',
        estilo: estilo,
        aspectRatio: categoryData.aspectRatio,
        generadoEn: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('[API] Error crítico:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      details: error.message
    });
  }
}
