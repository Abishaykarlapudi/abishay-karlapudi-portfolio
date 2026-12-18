import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mailConfig, makeLimiter, parseContact, sendContactNotice } from './contact.js';

dotenv.config();
const app = express();
if (process.env.RENDER === 'true') app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
app.use(express.json({ limit: '16kb' }));

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, maxlength: 254 },
  subject: { type: String, required: true, trim: true, maxlength: 160 },
  message: { type: String, required: true, trim: true, maxlength: 3000 },
  createdAt: { type: Date, default: Date.now },
  noticeStatus: String, noticeAttempts: Number, noticeNextAt: Date, noticeLease: Date
});
contactSchema.index({ noticeStatus: 1, noticeNextAt: 1 });
const ContactMessage = mongoose.model('ContactMessage', contactSchema);
const mail = mailConfig(process.env);
const limit = makeLimiter({ windowMs: 15 * 60 * 1000, perClient: 5, globalMax: 40 });

let busy = false;
async function flushNotices() {
  if (!mail || busy || mongoose.connection.readyState !== 1) return;
  busy = true;
  try {
    const now = new Date();
    // If a worker died after claiming the item, keep it for review rather than risk a duplicate email.
    await ContactMessage.updateMany({ noticeStatus: 'sending', noticeLease: { $lte: now } }, { $set: { noticeStatus: 'needs-review' } });
    const contact = await ContactMessage.findOneAndUpdate(
      { noticeStatus: 'queued', noticeNextAt: { $lte: now }, createdAt: { $gte: new Date(now.getTime() - 86400000) } },
      { $set: { noticeStatus: 'sending', noticeLease: new Date(now.getTime() + 60000) }, $inc: { noticeAttempts: 1 } },
      { sort: { noticeNextAt: 1 }, new: true }
    );
    if (!contact) return;
    const result = await sendContactNotice(mail, contact);
    const shouldRetry = result.retry && contact.noticeAttempts < 4;
    await ContactMessage.updateOne({ _id: contact._id, noticeStatus: 'sending' }, { $set: {
      noticeStatus: result.ok ? 'accepted' : shouldRetry ? 'queued' : 'needs-review',
      ...(shouldRetry ? { noticeNextAt: new Date(Date.now() + 30000 * 4 ** (contact.noticeAttempts - 1)) } : {})
    }, $unset: { noticeLease: 1 } });
    console.info('Contact notification status:', result.ok ? 'accepted' : shouldRetry ? 'retry scheduled' : 'saved for review', result.providerStatus);
  } catch {
    console.warn('Contact notification queue temporarily unavailable.');
  } finally {
    busy = false;
  }
}
if (mail) {
  setInterval(() => void flushNotices(), 15000).unref();
} else {
  console.info('Contact notification is not configured; submissions will be saved.');
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.post('/api/contact', async (req, res) => {
  const contact = parseContact(req.body);
  if (!contact) return res.status(400).json({ error: 'Fill in each field and enter a valid email address.' });
  const retryIn = limit(req.ip || req.socket.remoteAddress || 'unknown');
  if (retryIn) return res.set('Retry-After', String(retryIn)).status(429).json({ error: 'Too many messages. Please try again later.' });
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: 'The form is temporarily unavailable. Please try again shortly.' });
  try {
    await ContactMessage.create({ ...contact, ...(mail ? {
      noticeStatus: 'queued', noticeAttempts: 0, noticeNextAt: new Date()
    } : { noticeStatus: 'not-configured' }) });
    res.status(201).json({ success: true, message: 'Thanks! Your message has been received.' });
    if (mail) void flushNotices();
  } catch {
    console.warn('Contact message could not be saved.');
    res.status(500).json({ error: 'Unable to save your message.' });
  }
});
const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.join(here, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.join(clientDist, 'index.html'));
});
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Your message is too long.' });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'The request could not be read.' });
  console.warn('Unexpected portfolio server error.');
  return res.status(500).json({ error: 'Something went wrong. Please try again.' });
});
const port = process.env.PORT || 10000;
if (process.env.MONGODB_URI) mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.info('MongoDB connected'))
  .catch(() => console.warn('MongoDB connection failed.'));
else console.warn('MONGODB_URI is not set.');
app.listen(port, '0.0.0.0', () => console.info('Server running on port ' + port));
