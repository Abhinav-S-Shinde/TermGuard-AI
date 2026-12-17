import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import auditRoutes from './routes/auditRoutes.js';

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', auditRoutes);

app.get('/', (req, res) => {
  res.send('TermsGuard Backend API is Live!');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in dev mode on http://localhost:${PORT}`);
});