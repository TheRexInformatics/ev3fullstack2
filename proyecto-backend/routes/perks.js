const express = require('express');
const Perk = require('../models/Perk');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const router = express.Router();

// GET /api/perks - Obtener TODOS los perks (PÚBLICO)
router.get('/', async (req, res) => {
  try {
    const perks = await Perk.find().sort({ name: 1 });
    res.json(perks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/perks/:id - Obtener UN perk por ID (PÚBLICO)
router.get('/:id', async (req, res) => {
  try {
    const perk = await Perk.findById(req.params.id);
    if (!perk) {
      return res.status(404).json({ error: 'Perk no encontrado' });
    }
    res.json(perk);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/perks - Crear NUEVO perk (SOLO ADMIN)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const perk = new Perk(req.body);
    await perk.save();
    res.status(201).json(perk);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/perks/:id - Actualizar perk (SOLO ADMIN)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const perk = await Perk.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    if (!perk) {
      return res.status(404).json({ error: 'Perk no encontrado' });
    }
    res.json(perk);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/perks/:id - Eliminar perk (SOLO ADMIN)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const perk = await Perk.findByIdAndDelete(req.params.id);
    if (!perk) {
      return res.status(404).json({ error: 'Perk no encontrado' });
    }
    res.json({ message: 'Perk eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;