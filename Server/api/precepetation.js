import express from 'express';
import mongoDB from '../utils/db.js';
import MeanRainfallschema from '../models/mean_rainfall.js';
import ExtremeRainfallschema from '../models/extreme.js';
import DryRainfallschema from '../models/dry.js';
import climateModelSchema from '../models/climate_model.js';
import TaylorMetricSchema from '../models/taylor_metrics.js';
import sspDataSchema from '../models/ssp_data.js';
import nodemailer from 'nodemailer';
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

async function sendEmail(password,username,email,message,cate="feedback") {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // use STARTTLS (upgrade connection to TLS after connecting)
    auth: {
      user: process.env.user,
      pass: password,
    },
  });

  try {
    await transporter.verify();
    console.log("Server is ready to take our messages");
  } catch (err) {
    console.error("Verification failed:", err);
    return;
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.user, // sender address
      to: `${process.env.user},${process.env.cc_email}`, // list of recipients
      subject: `${cate} FROM ${username}`, // subject line
     html: `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#162b55;padding:24px 0;font-family:Arial,Helvetica,sans-serif;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #eceef1;">
          
          <!-- Header -->
          <tr>
            <td style="background-color:#162b55;padding:24px 32px;">
              <h1 style="margin:0;color:#ffffff;font-size:20px;font-weight:600;">Monsoon Atlas</h1>
              <p style="margin:4px 0 0;color:#a5b4fc;font-size:13px;">New ${cate} received</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding-bottom:16px;">
                    <p style="margin:0 0 4px;font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">Name</p>
                    <p style="margin:0;font-size:15px;color:#1a1a2e;font-weight:600;">${username}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding-bottom:16px;">
                    <p style="margin:0 0 4px;font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">Email</p>
                    <p style="margin:0;font-size:15px;color:#4f46e5;">
                      <a href="mailto:${email}" style="color:#4f46e5;text-decoration:none;">${email}</a>
                    </p>
                  </td>
                </tr>
                <tr>
                  <td>
                    <p style="margin:0 0 4px;font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">Message</p>
                    <div style="margin-top:6px;padding:16px;background-color:#fafbfc;border:1px solid #e2e5ea;border-radius:8px;font-size:15px;line-height:1.6;color:#374151;white-space:pre-wrap;">${message}</div>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:16px 32px;background-color:#fafbfc;border-top:1px solid #eceef1;">
              <p style="margin:0;font-size:12px;color:#9ca3af;">Sent automatically from the Monsoon Atlas feedback form.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
  `,
    });

     return true
  } catch (err) {
    console.error("Error while sending mail:", err);
    return false;
  }
}
  

router.get("/sendemail", async (req, res) => {
  try {
    const { name, email, message, category } = req.query;
    const trimmedName = name?.trim();
    const trimmedEmail = email?.trim();
    const trimmedMessage = message?.trim();
    const trimmedCategory = category?.trim() || 'Feedback';

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({ error: 'Invalid email address.' });
    }

    const emailSent = await sendEmail(
      process.env.Email_password,
      trimmedName.toUpperCase(),
      trimmedEmail,
      trimmedMessage,
      trimmedCategory.toUpperCase()
    );

    if (!emailSent) {
      return res.status(500).json({ error: 'Unable to send message.' });
    }

    res.json({ success: true, message: 'Message sent successfully.' });
  } catch (error) {
    console.error('Email sending error:', error);
    res.status(500).json({ error: 'Unable to send message.' });
  }
})

export default router;
