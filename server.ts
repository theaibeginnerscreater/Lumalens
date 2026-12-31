import {GoogleGenAI} from '@google/genai';
import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const VALID_MOVEMENT_IDS = [
  'slow-push-in',
  'low-tracking-glide',
  'parallax-arc-orbit',
  'foreground-wipe-reveal',
  'pedestal-rise-reveal',
  'tilt-up-sky-bridge',
  'lateral-shadow-slide',
  'pull-back-establishing',
  'top-down-drift',
  'locked-hyperlapse',
  'breathing-handheld',
  'whip-reveal',
] as const;

const VALID_LIGHTING_IDS = [
  'golden-hour',
  'blue-hour',
  'harsh-midday',
  'overcast',
  'rain-mist',
  'night-city',
  'window-light',
] as const;

const SCENE_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    sceneTitle: {
      type: 'string',
      description: 'Short natural title for the scene (3 to 6 words).',
    },
    sceneCategory: {
      type: 'string',
      description:
        'Category such as Portrait, Landscape, Street, Architecture, Nature, Food, Tabletop, Interior, Night City, or Action.',
    },
    sceneSummary: {
      type: 'string',
      description:
        'Concise 1-2 sentence read of what is happening, spatial depth, and dominant light.',
    },
    lightingRead: {
      type: 'string',
      description:
        'Brief analysis of light direction, contrast, color temperature, and any blown highlights or muddy shadows.',
    },
    detectedLightingId: {
      type: 'string',
      enum: [...VALID_LIGHTING_IDS],
      description: 'Closest matching lighting condition ID.',
    },
    objects: {
      type: 'array',
      description: 'Up to 6 prominent recognized objects or regions in the frame.',
      items: {
        type: 'object',
        properties: {
          label: {type: 'string', description: 'Object or element name.'},
          role: {
            type: 'string',
            description:
              'Composition role: Hero Subject, Foreground Frame, Leading Line, Midground Anchor, Background Context, or Light Source.',
          },
          detail: {
            type: 'string',
            description: 'One short observation about placement, focus, or lighting on this object.',
          },
          box: {
            type: 'object',
            description: 'Approximate normalized bounding box in percentages (0 to 100).',
            properties: {
              x: {type: 'number'},
              y: {type: 'number'},
              width: {type: 'number'},
              height: {type: 'number'},
            },
            required: ['x', 'y', 'width', 'height'],
          },
        },
        required: ['label', 'role', 'detail', 'box'],
      },
    },
    suggestions: {
      type: 'array',
      description: '3 to 4 concrete, immediately actionable suggestions to improve the photo.',
      items: {
        type: 'object',
        properties: {
          area: {
            type: 'string',
            enum: ['Framing', 'Exposure', 'Lighting', 'Angle', 'Focus', 'Cleanup'],
          },
          title: {type: 'string', description: 'Short imperative headline (3 to 7 words).'},
          tip: {
            type: 'string',
            description: 'Specific, practical instruction referencing elements actually visible in this frame.',
          },
        },
        required: ['area', 'title', 'tip'],
      },
    },
    iphoneSettings: {
      type: 'object',
      properties: {
        lens: {type: 'string', description: 'e.g., 1x Main (24mm), 2x Optical (48mm), 0.5x Ultra Wide, or 3x/5x Tele.'},
        mode: {type: 'string', description: 'e.g., Photo, Portrait, Night Mode, ProRAW, or 4K 24fps Video.'},
        evAdjustment: {type: 'string', description: 'e.g., -0.7 EV, -0.3 EV, +0.3 EV, or 0.0 EV.'},
        focusPoint: {type: 'string', description: 'Exact object or region to tap-hold for AE/AF Lock.'},
        whiteBalanceTip: {type: 'string', description: 'Short white balance or Photographic Style tip.'},
      },
      required: ['lens', 'mode', 'evAdjustment', 'focusPoint', 'whiteBalanceTip'],
    },
    recommendedMovementId: {
      type: 'string',
      enum: [...VALID_MOVEMENT_IDS],
      description: 'Best matching camera movement technique for filming this scene.',
    },
    movementReason: {
      type: 'string',
      description: 'One concise sentence explaining why this movement fits the scene and light.',
    },
  },
  required: [
    'sceneTitle',
    'sceneCategory',
    'sceneSummary',
    'lightingRead',
    'detectedLightingId',
    'objects',
    'suggestions',
    'iphoneSettings',
    'recommendedMovementId',
    'movementReason',
  ],
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '10mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({status: 'ok'});
  });

  app.post('/api/vision/analyze', async (req: Request, res: Response) => {
    try {
      const {imageBase64, mimeType, seasonHint} = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        seasonHint?: unknown;
      };

      if (typeof imageBase64 !== 'string' || imageBase64.trim().length < 32) {
        res.status(400).json({error: 'Missing or invalid image data.'});
        return;
      }

      const rawMime = typeof mimeType === 'string' ? mimeType.toLowerCase() : 'image/jpeg';
      if (!ALLOWED_MIME_TYPES.has(rawMime)) {
        res.status(400).json({error: 'Unsupported image format. Please use JPEG, PNG, or WebP.'});
        return;
      }

      const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');

      // Guard against oversized payloads (~7.5 MB binary)
      if (cleanBase64.length > 10_000_000) {
        res.status(413).json({error: 'Image is too large. Please try a smaller frame.'});
        return;
      }

      const safeSeason =
        typeof seasonHint === 'string' && seasonHint.trim().length <= 24
          ? seasonHint.trim()
          : 'current season';

      const ai = getGeminiClient();

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are an expert iPhone director of photography and visual composition coach inside LumaLens. Analyze the photo accurately: identify real visible objects with approximate percentage bounding boxes (x, y, width, height from 0 to 100 where x/y is top-left corner), read the actual lighting and exposure, and give crisp, concrete, non-generic tips that reference visible elements in the frame. Never invent objects that are not present.',
        input: [
          {
            type: 'image',
            mime_type: normalizedMime,
            data: cleanBase64,
          },
          {
            type: 'text',
            text: `Analyze this frame captured during ${safeSeason}. Recognize key objects with approximate bounding boxes, understand the scene and lighting, recommend ideal iPhone camera settings and the best camera movement ID for filming it, and give 3 to 4 practical suggestions to capture a stronger shot.`,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: SCENE_ANALYSIS_SCHEMA,
        },
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({error: 'The vision model returned an empty response. Please try again.'});
        return;
      }

      const analysis = JSON.parse(rawText);
      res.json(analysis);
    } catch (err: unknown) {
      const status =
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        typeof (err as {status?: unknown}).status === 'number'
          ? (err as {status: number}).status
          : 500;

      const message =
        err instanceof Error
          ? err.message
          : 'Failed to analyze this frame. Please try again.';

      console.error('Scene analysis error:', message);
      res.status(status >= 400 && status < 600 ? status : 500).json({error: message});
    }
  });

  if (!isProduction) {
    process.env.DISABLE_HMR = 'true';
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });

    // Vite 8 injects /@vite/client even when hmr/ws are false; skip opening
    // the unused HMR WebSocket while preserving updateStyle/createHotContext exports.
    app.get('/@vite/client', async (_req: Request, res: Response, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const patched = result.code
          .replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR WebSocket disabled in middleware mode */'
          )
          .replace(
            'else throw new SendBeforeConnectError("send was called before connect");',
            'else return;'
          )
          .replace(
            'else throw new SendBeforeConnectError("invoke was called before connect");',
            'else return;'
          );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(patched);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LumaLens server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
