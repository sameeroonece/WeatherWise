const express = require('express');
const weatherController = require('../controllers/weatherController');
const {
  validateLocationQuery,
  validateSearchQuery,
} = require('../middleware/validateRequest');

const router = express.Router();

router.get('/health', weatherController.getHealth);
router.get('/weather/current', validateLocationQuery, weatherController.getCurrentWeather);
router.get('/weather/forecast', validateLocationQuery, weatherController.getForecast);
router.get('/weather/dashboard', validateLocationQuery, weatherController.getDashboard);
router.get('/weather/search', validateSearchQuery, weatherController.searchCities);

module.exports = router;
