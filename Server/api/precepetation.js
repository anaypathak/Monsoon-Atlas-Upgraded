import express from 'express';
import mongoDB from '../utils/db.js';
import MeanRainfallschema from '../models/mean_rainfall.js';
import ExtremeRainfallschema from '../models/extreme.js';
import DryRainfallschema from '../models/dry.js';
import climateModelSchema from '../models/climate_model.js';
import TaylorMetricSchema from '../models/taylor_metrics.js';
import sspDataSchema from '../models/ssp_data.js';
const router = express.Router();

router.get('/mean_average_rainfalls', async (req, res) => {
  try {
    const {stateName} = req.query;
    const query = { $or: [{ state: stateName }, { State_Name: stateName }] };
    const data = await mongoDB.getData(MeanRainfallschema, query);
    res.json(data);
  } catch (error) {
    console.error('Error fetching mean average rainfalls data:', error);
    res.status(500).send('Internal Server Error');
  }
});
router.get('/extreme_state_rainfalls', async (req, res) => {
  try {
    const {stateName} = req.query;
    const query = { $or: [{ state: stateName }, { State_Name: stateName }] };
    const data = await mongoDB.getData(ExtremeRainfallschema, query);
    res.json(data);
  } catch (error) {
    console.error('Error fetching extreme state rainfalls data:', error);
    res.status(500).send('Internal Server Error');
  }
});

router.get('/dry_state_rainfalls', async (req, res) => {
  try {
    const {stateName} = req.query;
    const query = { $or: [{ state: stateName }, { State_Name: stateName }] };
    const data = await mongoDB.getData(DryRainfallschema, query);
    res.json(data);
  } catch (error) {
    console.error('Error fetching dry state rainfalls data:', error);
    res.status(500).send('Internal Server Error');
  }
});

router.get('/climate_model', async (req, res) => {
  try {
    let { model_names } = req.query;
    const query = {};
    if (model_names) {
      if (!Array.isArray(model_names)) {
        model_names = model_names.split(',').map(name => name.trim()).filter(Boolean);
      }
      if (model_names.length) {
        query.model_name = { $in: model_names };
      }
    }
    const data = await mongoDB.getData(climateModelSchema, query);
    res.json(data);
  } catch (error) {
    console.error('Error fetching climate model data:', error);
    res.status(500).send('Internal Server Error');
  }
});

router.get('/taylor_metrics', async (req, res) => {
  try {
    let { model_names } = req.query;
    const query = {};
    if (model_names) {
      if (!Array.isArray(model_names)) {
        model_names = model_names.split(',').map(name => name.trim()).filter(Boolean);
      }
      if (model_names.length) {
        query.Model = { $in: model_names };
      }
    }
    const data = await mongoDB.getData(TaylorMetricSchema, query);
    res.json(data);
  } catch (error) {
    console.error('Error fetching taylor metrics data:', error);
    res.status(500).send('Internal Server Error');
  }
});

router.get('/ssp_data', async (req, res) => {
  try {
    let { model_names, ssp_name } = req.query;
    const query = {};
    if (ssp_name) {
      query.ssp_name = ssp_name;
    }
    if (model_names) {
      if (!Array.isArray(model_names)) {
        model_names = model_names.split(',').map(name => name.trim()).filter(Boolean);
      }
      if (model_names.length) {
        query.model_name = { $in: model_names };
      }
    }
    console.log('Received model_names:', model_names);
    console.log('Received ssp_name:', ssp_name);
    const data = await mongoDB.getData(sspDataSchema, query);
    res.json(Array.isArray(data) ? data : []);
  } catch (error) {
    console.error('Error fetching ssp data:', error);
    res.status(500).send('Internal Server Error');
  }
});





router.post('/ai_insight', async (req, res) => {
  try {
    const { models = [], forcing = '', yearRange = '', stats = '' } = req.body;
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    const prompt = `You are a climate data analyst. Use the following model data to generate concise bullet-point insights connecting these CMIP6 attribution results to the forcing signal, anomalies, or relevant climate behavior.\n\nForcing: ${forcing}\nYear range: ${yearRange}\nModels: ${models.join(', ')}\nModel stats: ${stats}\n\nWrite 3–5 short bullet points. Mention trends, anomalies, event links, or implications for Indian monsoon rainfall. Use plain language and keep it focused.`;

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini',
        input: prompt,
        max_output_tokens: 250,
        temperature: 0.8
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', errorText);
      return res.status(502).json({ error: 'OpenAI request failed' });
    }

    const result = await response.json();
    const output = Array.isArray(result.output)
      ? result.output.map(item => item.content?.map(c => c.text || '').join('')).join('')
      : '';
    const text = output || result.output_text || (result.output?.[0]?.content?.map(c => c.text || '').join('')) || '';
    const trimmed = text.trim();
    res.json({ text: trimmed, reply: trimmed });
  } catch (error) {
    console.error('AI insight error:', error);
    res.status(500).json({ error: 'Unable to generate AI insight' });
  }
});

router.post('/chat_assistant', async (req, res) => {
  try {
    const { context = {}, message = '' } = req.body;
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    const prompt = `You are Monsoon Assistant, a helpful climate analyst for this dashboard. Use the page context and available chart or model data to answer the user's question clearly. Do not invent values. Context:\n${JSON.stringify(context, null, 2)}\n\nUser question:\n${message}`;

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini',
        input: prompt,
        max_output_tokens: 300,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', errorText);
      return res.status(502).json({ error: 'OpenAI request failed' });
    }

    const result = await response.json();
    const output = Array.isArray(result.output)
      ? result.output.map(item => item.content?.map(c => c.text || '').join('')).join('')
      : '';
    const text = output || result.output_text || (result.output?.[0]?.content?.map(c => c.text || '').join('')) || '';
    const trimmed = text.trim();
    res.json({ text: trimmed, reply: trimmed });
  } catch (error) {
    console.error('Chat assistant error:', error);
    res.status(500).json({ error: 'Unable to generate chat assistant response' });
  }
});

router.post('/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }

    console.log('Contact request received:', { name, email, message });
    res.json({ success: true, message: 'Your message has been received. We will get back to you soon.' });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ error: 'Unable to process contact request.' });
  }
});

export default router;
