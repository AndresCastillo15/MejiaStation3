// ================= CONFIGURA AQUÍ =================
const NOMBRE = 'Nicolás';
const MENSAJE = `Nico, que este año esté lleno de buenos juegos, buena música y gente que te quiere.

Gracias por ser buen amigo.
¡Feliz cumpleaños!`;
const MENSAJES_ANUNCIO = ['Feliz cumpleaños, ' + NOMBRE, 'Eres el mejor', 'Hoy es tu día', 'Gracias por ser tan buen amigo', 'Eres un crack', 'Otro año más de buenas partidas', 'Nunca cambies', 'Te lo mereces todo'];
const PRECIO_PREMIUM = 2500;
const FOTOS = [];      // ej: ['fotos/1.jpg','fotos/2.jpg']  (sin fotos usa marcadores)
const BIBLIOTECA = []; // Spotify: [{ nombre: 'Mosca - NSQK', url: 'https://open.spotify.com/album/ID' }, ...]
const GIFT_SONG = '';  // ej: 'musica/margot.mp3'  (NSQK - Margot, suena en el regalo)
const AD_MUSIC = '';   // ej: 'musica/anuncio.mp3'  (vacío = jingle sintético)
const MUSICA_JUEGOS = { alma: '', fnaf: '', ultra: '', zelda: '', jefe: '' };   // ej: { alma: 'musica/alma.mp3', jefe: 'musica/jefe.mp3' }. Sin archivo, el juego queda en silencio
const PREMIOS = { dodge: 1000, fnaf: 1500, ut: 1000, zelda1: 1000, zelda2: 1000, zelda3: 1500 };   // dinero por juego; suma 7000 = Premium + toda la tienda
const SONIDOS = {};    // reemplaza sonidos: boot welcome tick ok back trophy hit scare door win. ej: { susto: 'sonidos/susto.mp3' }
// ==================================================

