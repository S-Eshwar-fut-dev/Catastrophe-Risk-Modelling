import { Router } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { addDocuments, getStats } from '../services/chromaService.js';
import { validateAssetBatch } from '../services/dataValidator.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const { originalname, mimetype, buffer } = req.file;
    const content = buffer.toString('utf-8');

    if (mimetype === 'application/json' || originalname.endsWith('.json')) {
      const parsed = JSON.parse(content);
      const dataArray = Array.isArray(parsed) ? parsed : [parsed];
      const validation = validateAssetBatch(dataArray);

      const ids = validation.valid.map(() => uuidv4());
      const documents = validation.valid.map((a) => JSON.stringify(a));
      const metadatas = validation.valid.map((a) => ({
        assetId: a.assetId,
        policyId: a.policyId,
        type: a.type,
        region: `${a.lat},${a.lng}`,
        insuredValue: String(a.insuredValue),
      }));

      await addDocuments('insured_assets', { ids, documents, metadatas });

      return res.json({
        success: true,
        message: `Ingested ${validation.valid.length} assets`,
        invalid: validation.invalid.length,
        invalidDetails: validation.invalid.slice(0, 5),
      });
    }

    if (originalname.endsWith('.csv')) {
      const lines = content.split('\n').filter((l) => l.trim());
      const headers = lines[0].split(',').map((h) => h.trim());
      const records = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map((v) => v.trim());
        const record = {};
        headers.forEach((h, idx) => {
          const val = values[idx];
          record[h] = isNaN(val) ? val : Number(val);
        });
        records.push(record);
      }

      const validation = validateAssetBatch(records);
      const ids = validation.valid.map(() => uuidv4());
      const documents = validation.valid.map((a) => JSON.stringify(a));
      const metadatas = validation.valid.map((a) => ({
        assetId: a.assetId || 'unknown',
        policyId: a.policyId || 'unknown',
        type: a.type || 'unknown',
        region: `${a.lat},${a.lng}`,
        insuredValue: String(a.insuredValue || 0),
      }));

      await addDocuments('insured_assets', { ids, documents, metadatas });

      return res.json({
        success: true,
        message: `Ingested ${validation.valid.length} assets from CSV`,
        invalid: validation.invalid.length,
      });
    }

    if (mimetype === 'application/pdf' || originalname.endsWith('.pdf')) {
      let text = content;
      try {
        const pdfParse = await import('pdf-parse');
        const pdfData = await pdfParse.default(buffer);
        text = pdfData.text;
      } catch {
        text = content;
      }

      const chunks = [];
      const words = text.split(/\s+/);
      for (let i = 0; i < words.length; i += 200) {
        chunks.push(words.slice(i, i + 200).join(' '));
      }

      const ids = chunks.map(() => uuidv4());
      const metadatas = chunks.map((_, idx) => ({
        source: originalname,
        chunkIndex: String(idx),
        totalChunks: String(chunks.length),
        uploadedAt: new Date().toISOString(),
      }));

      await addDocuments('policy_documents', { ids, documents: chunks, metadatas });

      return res.json({
        success: true,
        message: `Ingested ${chunks.length} chunks from ${originalname}`,
        documentName: originalname,
      });
    }

    const ids = [uuidv4()];
    const metadatas = [{ source: originalname, uploadedAt: new Date().toISOString() }];
    await addDocuments('policy_documents', { ids, documents: [content], metadatas });

    res.json({ success: true, message: `Ingested document: ${originalname}` });
  } catch (err) {
    next(err);
  }
});

router.get('/stats', async (req, res, next) => {
  try {
    const stats = await getStats();
    res.json({ success: true, stats });
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const stats = await getStats();
    res.json({ success: true, message: 'Context refreshed', stats });
  } catch (err) {
    next(err);
  }
});

export default router;
