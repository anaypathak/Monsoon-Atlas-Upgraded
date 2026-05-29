import express from 'express';
import path from 'path';
import pagesRouter from './routes/pages.js';
import precep from './api/precepetation.js';
import { fileURLToPath } from 'url';
import mongoDB from './utils/db.js';
import MeanRainfallschema from './models/mean_rainfall.js';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });
const app = express();
const port = 3000;

app.use(express.json());
app.use('/public', express.static(path.join(__dirname, '../client/public')));
app.use('/assets', express.static(path.join(__dirname, '../client/assets')));
app.use('/utils', express.static(path.join(__dirname, '../client/utils')));
app.use('/data', express.static(path.join(__dirname, '../client/data')));

app.use('/pages', pagesRouter);
app.use('/api', precep);
async function startServer() {
  const dbUrl = process.env.MONGO_URI;
  const connected = await mongoDB.connect(dbUrl);

  if (!connected) {
    console.error('Unable to start server because MongoDB connection failed.');
    process.exit(1);
  }

  const data = await mongoDB.getData(MeanRainfallschema, { state: 'Telangana' });
  console.log(data);

  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/pages/index copy.html'));
  });

  app.listen(port, () => {
    console.log(`Monsoon Atlas is listening on port ${port}`);
  });
}

export default app;

startServer();
