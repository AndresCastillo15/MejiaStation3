// ================= CONFIGURA AQUÍ =================
const NOMBRE = 'Nicolás';
const MENSAJE = `Nico, espero que te haya gustado mucho esta mini pagina con jueguitos, me esforce en que sean de tu agrado, recuerda que siempre estaremos para ti, yo, y todos tus amigos,
te queremos mucho <3.

Gracias por ser buen amigo.
¡Feliz cumpleaños!`;
const GIFT_BACK = 'espero nunca olvides quienes estuvieron contigo, aunque puede que no nos volvamos a ver, agradecemos los momentos contigo.';   // texto en la parte de atrás del sobre (final del regalo)
const MENSAJES_ANUNCIO = ['Feliz cumpleaños, ' + NOMBRE, 'Eres el mejor', 'Hoy es tu día', 'Gracias por ser tan buen amigo', 'Eres un crack', 'Otro año más de amistad', 'Nunca cambies', 'Te lo mereces todo', 'Sigue siempre asi!', 'Lo vas a lograr todo'];
const PRECIO_PREMIUM = 2500;
const FOTOS = Array.from({ length: 85 }, (_, i) =>
  `fotos/foto (${i + 1}).jpg`
).sort(() => Math.random() - 0.5);

const BIBLIOTECA = [
  {
    nombre: 'Mosca - NSQK',
    url: 'https://open.spotify.com/intl-es/album/5CIFqAiWMZ4ZxS9BvUBC6q?si=mYS6nlqtTHeIacEaZz03Jw'
  },
  {
    nombre: 'OMAKASE - Alvaro Dias',
    url: 'https://open.spotify.com/album/79TuXcubVSnQDvvvzEbIY2'
  },
  {
    nombre: 'Un Regalito mio',
    url: 'https://open.spotify.com/playlist/6aJW74pwBTjL059lfjJqrL?si=f54276c5c21046a7&pt=5898b60aae9a297eec383f745b95a5ef'
  },
  {
    nombre: 'DAISY - rusowsky',
    url: 'https://open.spotify.com/intl-es/album/0o1RGF3A02UN1aVAX1SLuQ?si=BM1mRGZwQJGrvBdTekVOcg'
  },
  {
    nombre: 'Soy un fatalista - Easykid',
    url: 'https://open.spotify.com/intl-es/album/5Ggkzq2WtTf1EV1yFWTWmd?si=KiZknhLuQWKeC3IKdux22A'
  }
];

const GIFT_BACK2 = 'Todos estos recuerdos... nunca nos olvides nico, nosotros nunca lo haremos, cada imagen es como volver a vivirlo, te queremos mucho!!.'; 
const GIFT_END = 'theend/theend.jpg';  
const GIFT_SONG = 'musica/MARGOT - Nsqk.mp3';
const AD_MUSIC = 'sonidos/anuncios.mp3';
const MUSICA_JUEGOS = { alma: 'musica/068. Death By Glamour (UNDERTALE Soundtrack) - Toby Fox.mp3', fnaf: 'musica/Fan (Office) [Sound Effect] - FNAF Sounds.mp3', ultra: 'musica/meganeko - The Cyber Grind (Ultrakill Soundtrack) - meganeko.mp3', zelda: 'musica/29 - The Legend of Zelda Ocarina of Time Complete Soundtrack - 29 Mini Game - OptimusPike.mp3', jefe: 'musica/77 - The Legend of Zelda Ocarina of Time Complete Soundtrack - 77 Ganondorf Battle - OptimusPike.mp3' };   // ej: { alma: 'musica/alma.mp3', jefe: 'musica/jefe.mp3' }. Sin archivo, el juego queda en silencio
const PREMIOS = { dodge: 1000, fnaf: 1500, ut: 1000, zelda1: 1000, zelda2: 1000, zelda3: 1500 };
const SONIDOS = {
  chest: 'sonidos/8 - The Legend of Zelda Ocarina of Time Complete Soundtrack - 08 Item Catch - OptimusPike.mp3',
  scare: 'sonidos/jumpscare.mp3',
  sinluz: 'sonidos/sinluz.mp3'
};