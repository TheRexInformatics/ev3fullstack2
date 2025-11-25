const express = require('express');
const User = require('../models/User');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const router = express.Router();

// GET /api/users - Obtener todos los usuarios (SOLO ADMIN)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/users/:id - Eliminar usuario (SOLO ADMIN)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (req.params.id === req.usuario.id) {
      return res.status(400).json({ message: 'No puedes eliminarte a ti mismo' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json({ message: 'Usuario eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/users/toggle-admin/:id - Cambiar rol admin (SOLO ADMIN)
router.put('/toggle-admin/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (req.params.id === req.usuario.id) {
      return res.status(400).json({ message: 'No puedes cambiar tu propio rol' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    user.isAdmin = !user.isAdmin;
    await user.save();

    res.json({ 
      message: `Usuario ${user.isAdmin ? 'ahora es admin' : 'ya no es admin'}`,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;