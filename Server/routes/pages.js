import express from 'express';
const router = express.Router();

router.get('/precipitation', (req, res) => {
  res.sendFile('precipitation.html', { root: './client/pages' });
});

router.get('/climate_model', (req, res) => {
  res.sendFile('climate_model.html', { root: './client/pages' });
});

export default router;
