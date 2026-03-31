const express = require('express');
const router = express.Router();
const Therapist = require('../models/Therapist');

router.get('/', async (req, res) => {
  try {
    const list = await Therapist.find();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch therapists' });
  }
});

router.post('/', async (req, res) => {
  try {
    const therapist = new Therapist(req.body);
    await therapist.save();
    res.status(201).json(therapist);
  } catch (err) {
    res.status(400).json({ error: 'Invalid therapist data' });
  }
});

module.exports = router;
