/* ==================================
 * IMPORTACIONES
 * ================================== */
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

// ✅ Importación de Transbank
const { WebpayPlus, Options, IntegrationApiKeys, IntegrationCommerceCodes, Environment } = require('transbank-sdk');

/* ==================================
 * INICIALIZACIÓN Y CONEXIÓN A BD
 * ================================== */
const app = express();
const PORT = 8080;  // ← O ESTA
const JWT_SECRET = 'mi-clave-secreta-para-tokens-123';

const MONGO_URI = "mongodb+srv://viplat:572364@posterdream.dialyf6.mongodb.net/PosterDream?retryWrites=true&w=majority";

const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('¡Base de datos MongoDB conectada con éxito!');
    } catch (err) {
        console.error('Error al conectar a MongoDB:', err.message);
        process.exit(1);
    }
};
connectDB();

/* ==================================
 * ✅ CONFIGURACIÓN DE TRANSBANK
 * ================================== */
const tbk = new WebpayPlus.Transaction(
    new Options(
        IntegrationCommerceCodes.WEBPAY_PLUS,
        IntegrationApiKeys.WEBPAY,
        Environment.Integration
    )
);

/* ==================================
 * MODELOS DE LA BASE DE DATOS
 * ================================== */

// --- Modelo de Usuario ---
const UserSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    rut: { type: String, required: true },
    direccion: { type: String, required: true },
    isAdmin: { type: Boolean, default: false }
});
const User = mongoose.model('User', UserSchema);

// --- Modelo de Producto ---
const ProductSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    precio: { type: Number, required: true },
    imagen: { type: String, required: true },
    categoria: { type: String, required: true },
    descripcion: { type: String, default: "" }
}, { timestamps: true });
const Product = mongoose.model('Product', ProductSchema);

// --- Modelo de Blog ---
const BlogSchema = new mongoose.Schema({
    titulo: { type: String, required: true },
    fecha: { type: String, required: true },
    autor: { type: String, required: true },
    imagen: { type: String },
    contenido: { type: String, required: true }
}, { timestamps: true });
const Blog = mongoose.model('Blog', BlogSchema);

// --- Modelo de Carrito ---
const CarritoSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [
        {
            producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
            cantidad: { type: Number, required: true, min: 1, default: 1 }
        }
    ]
}, { timestamps: true });
const Carrito = mongoose.model('Carrito', CarritoSchema);

// --- Modelo de Orden para Webpay ---
const OrderSchema = new mongoose.Schema({
    userName: { type: String, required: true },
    email: { type: String, required: true },
    total: { type: Number, required: true },
    status: { 
        type: String, 
        required: true, 
        default: 'pending',
        enum: ['pending', 'paid', 'failed']
    },
    token: { 
        type: String,
        default: null
    },
    buyOrder: { 
        type: String,
        required: true,
        unique: true
    },
    sessionId: { 
        type: String,
        required: true
    },
    paymentResult: { 
        type: Object,
        default: null
    }
}, { timestamps: true });
const Order = mongoose.model('Order', OrderSchema);

// ==================================
// ✅ MODELOS DEAD BY DAYLIGHT - SOLO KILLERS
// ==================================

// --- Modelo de Killer ---
const KillerSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    unique: true
  },
  realm: { 
    type: String, 
    required: true 
  },
  power: { 
    type: String, 
    required: true 
  },
  speed: { 
  type: Number, 
  required: true,
  min: 3.8,    // ← CAMBIA 4.0 POR 3.8
  max: 4.6
},
  terrorRadius: { 
    type: Number, 
    required: true,
    min: 0,
    max: 50
  },
  height: { 
    type: String, 
    required: true,
    enum: ['Short', 'Average', 'Tall'],
    default: 'Average'
  },
  difficulty: { 
    type: String, 
    required: true,
    enum: ['Easy', 'Moderate', 'Hard']
  },
  image: { 
    type: String, 
    default: '/images/default-killer.jpg'
  },
  description: { 
    type: String, 
    default: ''
  }
}, { 
  timestamps: true 
});
const Killer = mongoose.model('Killer', KillerSchema);

// --- Modelo de Perk ---
const PerkSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    unique: true
  },
  description: { 
    type: String, 
    required: true 
  },
  type: { 
    type: String, 
    required: true,
    enum: ['Killer', 'Survivor', 'Universal']
  },
  character: { 
    type: String, 
    default: 'Universal'
  },
  tier: { 
    type: String, 
    enum: ['Common', 'Uncommon', 'Rare', 'Very Rare', 'Ultra Rare'],
    default: 'Common'
  },
  image: { 
    type: String, 
    default: '/images/default-perk.jpg'
  },
  cooldown: { 
    type: Number, 
    default: 0 
  },
  effect: { 
    type: String, 
    default: '' 
  }
}, { 
  timestamps: true 
});
const Perk = mongoose.model('Perk', PerkSchema);

// --- Modelo de Match ---
const MatchSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  killer: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Killer' 
  },
  map: { 
    type: String, 
    required: true 
  },
  result: { 
    type: String, 
    required: true,
    enum: ['win', 'loss', 'pending'],
    default: 'pending'
  },
  duration: { 
    type: Number, 
    min: 0 
  },
  points: { 
    type: Number, 
    default: 0 
  },
  notes: { 
    type: String 
  }
}, { 
  timestamps: true 
});
const Match = mongoose.model('Match', MatchSchema);

/* ==================================
 * MIDDLEWARES
 * ================================== */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Middleware de autenticación
const authMiddleware = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ message: 'No hay token, permiso denegado' });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.usuario = decoded.usuario;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token no es válido' });
    }
};

const adminMiddleware = (req, res, next) => {
    if (!req.usuario || !req.usuario.isAdmin) {
        return res.status(403).json({ message: 'Acceso denegado.' });
    }
    next();
};

/* ==================================
 * RUTAS DE LA API EXISTENTES
 * ================================== */

// --- RUTAS PÚBLICAS ---
app.get('/api/productos', async (req, res) => {
    try {
        const productos = await Product.find().sort({ createdAt: -1 });
        res.json(productos);
    } catch (err) {
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

app.get('/api/productos/:id', async (req, res) => {
    try {
        const producto = await Product.findById(req.params.id);
        if (!producto) return res.status(404).json({ message: 'Producto no encontrado' });
        res.json(producto);
    } catch (err) {
        res.status(500).json({ message: 'Error de servidor o ID inválido' });
    }
});

app.get('/api/blogs', async (req, res) => {
    try {
        const blogs = await Blog.find().sort({ createdAt: -1 });
        res.json(blogs);
    } catch (err) {
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

app.get('/api/blogs/:id', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ message: 'Artículo no encontrado' });
        res.json(blog);
    } catch (err) {
        res.status(500).json({ message: 'Error de servidor o ID inválido' });
    }
});

// --- AUTENTICACIÓN ---
app.post('/api/auth/register', async (req, res) => {
    try {
        const { nombre, email, password, rut, direccion } = req.body;
        let usuario = await User.findOne({ email });
        if (usuario) return res.status(400).json({ message: 'El email ya está registrado.' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        usuario = new User({
            nombre, email, password: hashedPassword, rut, direccion,
            isAdmin: (await User.countDocuments()) === 0
        });
        await usuario.save();

        const payload = {
            usuario: { id: usuario.id, nombre: usuario.nombre, isAdmin: usuario.isAdmin }
        };
        
        jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' }, (err, token) => {
            if (err) throw err;
            res.json({ 
                token, 
                isAdmin: usuario.isAdmin,
                user: {
                    id: usuario.id,
                    nombre: usuario.nombre,
                    email: usuario.email
                }
            });
        });
    } catch (error) {
        res.status(500).json({ message: 'Error en el servidor.' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const usuario = await User.findOne({ email });
        if (!usuario) return res.status(400).json({ message: 'Email o contraseña incorrectos.' });

        const isMatch = await bcrypt.compare(password, usuario.password);
        if (!isMatch) return res.status(400).json({ message: 'Email o contraseña incorrectos.' });

        const payload = {
            usuario: { id: usuario.id, nombre: usuario.nombre, isAdmin: usuario.isAdmin }
        };
        jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' }, (err, token) => {
            if (err) throw err;
            res.json({ 
                token, 
                isAdmin: usuario.isAdmin,
                user: {
                    id: usuario.id,
                    nombre: usuario.nombre,
                    email: usuario.email
                }
            });
        });
    } catch (error) {
        res.status(500).json({ message: 'Error en el servidor.' });
    }
});

// --- CARRITO ---
app.get('/api/carrito', authMiddleware, async (req, res) => {
    try {
        const carrito = await Carrito.findOne({ user: req.usuario.id }).populate('items.producto');
        if (!carrito) return res.json([]);
        res.json(carrito.items);
    } catch (err) {
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

app.post('/api/carrito/agregar', authMiddleware, async (req, res) => {
    const { productoId } = req.body;
    const userId = req.usuario.id;
    try {
        let carrito = await Carrito.findOne({ user: userId });
        if (!carrito) carrito = new Carrito({ user: userId, items: [] });

        const itemExistente = carrito.items.find(item => item.producto.toString() === productoId);
        if (itemExistente) itemExistente.cantidad += 1;
        else carrito.items.push({ producto: productoId, cantidad: 1 });

        await carrito.save();
        res.status(200).json({ message: 'Producto añadido al carrito' });
    } catch (err) {
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

app.delete('/api/carrito/eliminar/:productoId', authMiddleware, async (req, res) => {
    const { productoId } = req.params;
    const userId = req.usuario.id;
    try {
        const carrito = await Carrito.findOne({ user: userId });
        if (carrito) {
            carrito.items = carrito.items.filter(item => item.producto.toString() !== productoId);
            await carrito.save();
        }
        res.status(200).json({ message: 'Producto eliminado del carrito' });
    } catch (err) {
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

app.delete('/api/carrito/vaciar', authMiddleware, async (req, res) => {
    const userId = req.usuario.id;
    try {
        await Carrito.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
        res.status(200).json({ message: 'Carrito vaciado con éxito' });
    } catch (err) {
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// --- ADMIN ---
app.post('/api/productos', [authMiddleware, adminMiddleware], async (req, res) => {
    const { nombre, precio, imagen, categoria, descripcion } = req.body;
    const nuevoProducto = new Product({ nombre, precio: parseFloat(precio), imagen, categoria, descripcion });
    const productoGuardado = await nuevoProducto.save();
    res.status(201).json(productoGuardado);
});

app.delete('/api/productos/:id', [authMiddleware, adminMiddleware], async (req, res) => {
    const producto = await Product.findById(req.params.id);
    if (!producto) return res.status(404).json({ message: 'Producto no encontrado' });
    await producto.deleteOne();
    res.status(200).json({ message: 'Producto eliminado con éxito' });
});

app.put('/api/productos/:id', [authMiddleware, adminMiddleware], async (req, res) => {
    const producto = await Product.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!producto) return res.status(404).json({ message: 'Producto no encontrado' });
    res.status(200).json(producto);
});

app.get('/api/users', [authMiddleware, adminMiddleware], async (req, res) => {
    const users = await User.find().select('-password');
    res.json(users);
});

app.delete('/api/users/:id', [authMiddleware, adminMiddleware], async (req, res) => {
    if (req.params.id === req.usuario.id) return res.status(400).json({ message: 'No puedes eliminar tu propia cuenta.' });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    await user.deleteOne();
    res.status(200).json({ message: 'Usuario eliminado con éxito' });
});

app.put('/api/users/toggle-admin/:id', [authMiddleware, adminMiddleware], async (req, res) => {
    if (req.params.id === req.usuario.id) return res.status(400).json({ message: 'No puedes cambiar tu propio estado.' });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    user.isAdmin = !user.isAdmin;
    await user.save();
    res.status(200).json({ message: 'Estado de admin actualizado' });
});

// --- WEBPAY ---
app.post('/api/pay', async (req, res) => {
  const { userName, email, total } = req.body;

  try {
    if (!userName || !email || !total) {
      return res.status(400).json({ error: 'Faltan datos para crear la orden' });
    }

    const buyOrder = `BO-${Date.now()}`;
    const sessionId = `SID-${Date.now()}`;
    const amount = Math.round(total);
    const returnUrl = "http://localhost:5173/payment-result";

    const newOrder = new Order({
      userName,
      email,
      total: amount,
      status: 'pending',
      buyOrder,
      sessionId
    });

    const createResponse = await tbk.create(buyOrder, sessionId, amount, returnUrl);

    newOrder.token = createResponse.token;
    await newOrder.save();

    res.json({
      url: createResponse.url,
      token: createResponse.token
    });

  } catch (error) {
    console.error("Error al crear pago en Webpay:", error);
    res.status(500).json({ error: 'Error al iniciar el pago', details: error.message });
  }
});

app.post('/api/commit', async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ error: 'No se proporcionó token' });
  }

  let order;

  try {
    order = await Order.findOne({ token: token });
    if (!order) {
      return res.status(404).json({ error: 'Orden no encontrada' });
    }

    const commitResponse = await tbk.commit(token);

    order.paymentResult = commitResponse;

    if (commitResponse.responseCode === 0) {
      order.status = 'paid';
    } else {
      order.status = 'failed';
    }

    await order.save();
    
    res.json(commitResponse);

  } catch (error) {
    console.error("Error al confirmar pago en Webpay:", error);
    if (order) {
      order.status = 'failed';
      order.paymentResult = { error: error.message };
      await order.save();
    }
    res.status(500).json({ error: 'Error al confirmar el pago', details: error.message });
  }
});

// ==================================
// ✅ RUTAS DEAD BY DAYLIGHT - SOLO KILLERS
// ==================================

// --- KILLERS ---
app.get('/api/killers', async (req, res) => {
  try {
    const killers = await Killer.find().sort({ name: 1 });
    res.json(killers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/killers/:id', async (req, res) => {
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

app.post('/api/killers', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const killer = new Killer(req.body);
    await killer.save();
    res.status(201).json(killer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/api/killers/:id', authMiddleware, adminMiddleware, async (req, res) => {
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

app.delete('/api/killers/:id', authMiddleware, adminMiddleware, async (req, res) => {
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

// --- PERKS ---
app.get('/api/perks', async (req, res) => {
  try {
    const perks = await Perk.find().sort({ name: 1 });
    res.json(perks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/perks/:id', async (req, res) => {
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

app.post('/api/perks', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const perk = new Perk(req.body);
    await perk.save();
    res.status(201).json(perk);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/api/perks/:id', authMiddleware, adminMiddleware, async (req, res) => {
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

app.delete('/api/perks/:id', authMiddleware, adminMiddleware, async (req, res) => {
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

// --- MATCHES - ENDPOINTS COMPLETOS ---
app.get('/api/matches', authMiddleware, async (req, res) => {
  try {
    const matches = await Match.find({ user: req.usuario.id })
      .populate('killer')
      .sort({ createdAt: -1 });
    res.json(matches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/matches/active', authMiddleware, async (req, res) => {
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

app.post('/api/matches', authMiddleware, async (req, res) => {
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

app.post('/api/matches/select-killer', authMiddleware, async (req, res) => {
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

app.put('/api/matches/:id/finish', authMiddleware, async (req, res) => {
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

app.delete('/api/matches/:id', authMiddleware, async (req, res) => {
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

// --- USUARIOS - ENDPOINT ADICIONAL ---
app.get('/api/users/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.usuario.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error en el servidor' });
  }
});

// ==================================
// ✅ SOLUCIÓN 2: ENDPOINT PÚBLICO PARA CREAR DATOS DE PRUEBA
// ==================================

app.post('/api/create-demo-data', async (req, res) => {
    try {
        // Datos de killers de demostración
        const demoKillers = [
            {
                name: "The Trapper",
                realm: "MacMillan Estate",
                power: "Bear Traps",
                speed: 4.6,
                terrorRadius: 32,
                height: "Tall",
                difficulty: "Easy",
                description: "El asesino original, maestro de las trampas de oso."
            },
            {
                name: "The Wraith",
                realm: "Autohaven Wreckers",
                power: "Wailing Bell",
                speed: 4.6,
                terrorRadius: 24,
                height: "Average",
                difficulty: "Easy",
                description: "Un espíritu vengativo que puede volverse invisible."
            },
            {
                name: "The Nurse",
                realm: "Crotus Prenn Asylum",
                power: "Spencer's Last Breath",
                speed: 3.8,
                terrorRadius: 32,
                height: "Average",
                difficulty: "Hard",
                description: "Puede teletransportarse a través de obstáculos."
            },
            {
                name: "The Huntress",
                realm: "The Red Forest",
                power: "Hunting Hatchets",
                speed: 4.4,
                terrorRadius: 20,
                height: "Tall",
                difficulty: "Moderate",
                description: "Lanza hachas mortales a distancia."
            }
        ];

        // Datos de perks de demostración
        const demoPerks = [
            {
                name: "Barbecue & Chilli",
                description: "Después de colgar a un superviviente, todos los demás supervivientes fuera de un cierto rango se revelan.",
                type: "Killer",
                character: "The Cannibal",
                tier: "Rare",
                effect: "Aura reading"
            },
            {
                name: "Hex: Ruin",
                description: "Una habilidad maldita que afecta a los generadores. Los generadores regresan automáticamente cuando no se reparan.",
                type: "Killer",
                character: "The Hag",
                tier: "Very Rare",
                effect: "Generator regression"
            },
            {
                name: "No One Escapes Death",
                description: "Una habilidad maldita que se activa una vez que se reparan los generadores. Aumenta tu velocidad y permite derribar supervivientes de un golpe.",
                type: "Killer",
                character: "Universal",
                tier: "Ultra Rare",
                effect: "One-hit down"
            }
        ];

        // Limpiar y crear nuevos datos
        await Killer.deleteMany({});
        await Perk.deleteMany({});
        
        await Killer.insertMany(demoKillers);
        await Perk.insertMany(demoPerks);

        res.json({ 
            success: true,
            message: 'Datos de demostración creados exitosamente',
            data: {
                killers: demoKillers.length,
                perks: demoPerks.length
            }
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false,
            error: error.message 
        });
    }
});

// ==================================
// ✅ ENDPOINT DE DIAGNÓSTICO
// ==================================

app.get('/api/status', async (req, res) => {
    try {
        const killerCount = await Killer.countDocuments();
        const perkCount = await Perk.countDocuments();
        const userCount = await User.countDocuments();
        
        res.json({
            server: 'running',
            database: 'connected', 
            collections: {
                killers: killerCount,
                perks: perkCount,
                users: userCount
            },
            message: killerCount === 0 ? 
                'Servidor funciona pero no hay killers. Usa POST /api/create-demo-data' : 
                'Todo funciona correctamente'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================================
// RUTA DE PRUEBA
// ==================================
app.get('/api', (req, res) => {
  res.json({ 
    message: 'Backend funcionando correctamente',
    version: '1.0.0',
    dbd: 'Killers Only',
    endpoints: {
      status: 'GET /api/status',
      createDemoData: 'POST /api/create-demo-data',
      killers: 'GET /api/killers',
      perks: 'GET /api/perks'
    }
  });
});

/* ==================================
 * ENCENDER EL SERVIDOR
 * ================================== */
app.listen(PORT, () => {
    console.log(`¡Servidor Backend corriendo en http://localhost:${PORT}`);
    console.log(`✅ Dead By Daylight API - SOLO KILLERS activa`);
    console.log(`📊 Para crear datos de prueba: POST http://localhost:${PORT}/api/create-demo-data`);
});