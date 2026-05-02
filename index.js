import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import { GoogleGenAI } from '@google/genai';

const _filename = fileURLToPath(import.meta.url);
const _dirname = path.dirname(_filename);
const app= express();
const ai = new GoogleGenAI({apiKey: process.env.Gemini_API_KEY});


const GEMINI_MODEL = 'gemini-2.5-flash-lite';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(_dirname, 'public')));

const PORT = 3000;
app.listen(PORT,() => console.log(`server is ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const {conversation}= req.body;
    try{
        if(!Array.isArray(conversation)) throw new Error('message must be an array!');
        const contents = conversation.map(({role,text})=> ({
            role,
            parts: [{text}]
        }));
        const response = await ai.models.generateContent ({
            model : GEMINI_MODEL,
            contents : contents,
            config: {
                temperature: 0.3,
                topP: 0.5,
                  systemInstruction:
                  'anda adalah personal asisten yang ramah, tolong dibantu untuk mencari solusi dari masalah mereka, jawab dengan kalimat yang ramah serta komunikatif agar user betah bertanya dengan chatbot'
            }
        })
        res.status(200).json({result: response.text});

    }catch (e){
        res.status(500).json({error: e.message});
    }
});