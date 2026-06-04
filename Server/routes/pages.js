import express from 'express';
const router = express.Router();

router.get('/precipitation', (req, res) => {
  res.sendFile('precipitation.html', { root: './client/pages' });
});

router.get('/energy_sector', (req, res) => {
  res.sendFile('energy_sector.html', { root: './client/pages' });
});
router.get('/understanding_terms', (req, res) => {
  res.sendFile('understanding_terms.html', { root: './client/pages' });
});
router.get('/people', (req, res) => {
  res.sendFile('people.html', { root: './client/pages' });
});
router.get('/physics', (req, res) => {
  res.sendFile('physics.html', { root: './client/pages' });
});
router.get('/climate_model', (req, res) => {
  res.sendFile('climate_model.html', { root: './client/pages' });
});

router.get('/contact', (req, res) => {
  res.sendFile('contact.html', { root: './client/pages' });
});

export default router;
