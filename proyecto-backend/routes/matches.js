const express = require('express');
const Match = require('../models/Match');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

// GET /api/matches - Obtener partidas del usuario autenticado
router.get('/', authMiddleware, async (req, res) => {
  try {
    const matches = await Match.find({ user: req.usuario.id })
      .populate('killer')
      .sort({ createdAt: -1 });
    res.json(matches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/matches/active - Obtener conteo de partidas activas
router.get('/active', authMiddleware, async (req, res) => {
  try {
    const count = await Match.countDocuments({ 
      user: req.usuario.id,
      result: 'pending'
    });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/matches - Crear nueva partida
router.post('/', authMiddleware, async (req, res) => {
  try {
    const matchData = {
      ...req.body,
      user: req.usuario.id
    };
    const match = new Match(matchData);
    await match.save();
    
    await match.populate('killer');
    
    res.status(201).json(match);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST /api/matches/select-killer - Seleccionar killer específico
router.post('/select-killer', authMiddleware, async (req, res) => {
  try {
    const { killerId } = req.body;
    
    res.json({ 
      message: 'Asesino seleccionado correctamente',
      killerId,
      selected: true
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/matches/:id/finish - Finalizar partida
router.put('/:id/finish', authMiddleware, async (req, res) => {
  try {
    const { result, points, duration } = req.body;
    
    const match = await Match.findOneAndUpdate(
      { _id: req.params.id, user: req.usuario.id },
      { 
        result,
        points: points || 0,
        duration: duration || 0
      },
      { new: true, runValidators: true }
    ).populate('killer');
    
    if (!match) {
      return res.status(404).json({ error: 'Partida no encontrada' });
    }
    
    res.json(match);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/matches/:id - Actualizar partida
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const match = await Match.findOneAndUpdate(
      { _id: req.params.id, user: req.usuario.id },
      req.body,
      { new: true, runValidators: true }
    ).populate('killer');
    
    if (!match) {
      return res.status(404).json({ error: 'Partida no encontrada' });
    }
    res.json(match);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/matches/:id - Eliminar partida
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const match = await Match.findOneAndDelete({
      _id: req.params.id,
      user: req.usuario.id
    });
    
    if (!match) {
      return res.status(404).json({ error: 'Partida no encontrada' });
    }
    res.json({ message: 'Partida eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;