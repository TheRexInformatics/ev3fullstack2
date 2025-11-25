const express = require('express');
const Killer = require('../models/killer');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const router = express.Router();

// ✅ GET /api/killers - Obtener TODOS los asesinos (PÚBLICO)
router.get('/', async (req, res) => {
  try {
    const killers = await Killer.find().sort({ name: 1 });
    res.json(killers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ GET /api/killers/:id - Obtener UN asesino por ID (PÚBLICO)
router.get('/:id', async (req, res) => {
  try {
    const killer = await Killer.findById(req.params.id);
    if (!killer) {
      return res.status(404).json({ error: 'Asesino no encontrado' });
    }
    res.json(killer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ POST /api/killers - Crear NUEVO asesino (SOLO ADMIN)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const killer = new Killer(req.body);
    await killer.save();
    res.status(201).json(killer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ✅ PUT /api/killers/:id - Actualizar asesino (SOLO ADMIN)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const killer = await Killer.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    if (!killer) {
      return res.status(404).json({ error: 'Asesino no encontrado' });
    }
    res.json(killer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ✅ DELETE /api/killers/:id - Eliminar asesino (SOLO ADMIN)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const killer = await Killer.findByIdAndDelete(req.params.id);
    if (!killer) {
      return res.status(404).json({ error: 'Asesino no encontrado' });
    }
    res.json({ message: 'Asesino eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ GET /api/killers/search/:name - Buscar asesinos por nombre
router.get('/search/:name', async (req, res) => {
  try {
    const killers = await Killer.find({
      name: { $regex: req.params.name, $options: 'i' }
    });
    res.json(killers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;