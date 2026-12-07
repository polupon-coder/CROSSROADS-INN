// Idioma de la interfaz (español / inglés). Los textos se escriben en español en el código y se
// traducen al pintarlos con tr(). Si falta una traducción, se muestra el texto en español.
let lang = 'es';
try { lang = localStorage.getItem('fa_idioma') || ((navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en'); } catch (e) {}
export function idioma() { return lang; }
export function cambiarIdioma(l) { lang = l; try { localStorage.setItem('fa_idioma', l); } catch (e) {} document.documentElement.lang = l; }

const EN = {
  'No tendría efecto': 'It would have no effect', 'Entendido': 'Got it', 'Ataques especiales': 'Special attacks',
  'Ninguna de tus tropas está herida en esa zona.': 'None of your troops is wounded in that area.', 'No hay tropas tuyas en esa zona para proteger.': 'There are none of your troops in that area to protect.',
  'No hay enemigos en esa zona: el diamante se desperdiciaría.': 'There are no enemies in that area: the diamond would be wasted.', 'No hay enemigos en esa zona: el ataque se desperdiciaría.': 'There are no enemies in that area: the attack would be wasted.',
  'Tus tropas de ese tipo no están combatiendo ahora.': 'Your troops of that type are not fighting right now.', 'Tu caballería está parada: dale una orden de mover o atacar primero.': 'Your cavalry is standing still: give it a move or attack order first.',
  'No hay enemigos junto a tus colosos.': 'There are no enemies next to your colossi.', 'Aún se está recargando.': 'It is still recharging.',
  'vida': 'health', 'Diamantes': 'Diamonds', 'Ataque': 'Attack', 'Defensa': 'Defense',
  'Rubí de fuego': 'Fire Ruby', 'Zafiro de escarcha': 'Frost Sapphire', 'Esmeralda vital': 'Life Emerald', 'Topacio del rayo': 'Lightning Topaz', 'Amatista maldita': 'Cursed Amethyst', 'Diamante protector': 'Warding Diamond', 'Ónice sísmico': 'Seismic Onyx',
  'Lluvia de fuego: gran daño en área.': 'Rain of fire: heavy area damage.', 'Escarcha: daña y frena mucho a los enemigos.': 'Frost: damages and greatly slows enemies.', 'Curación: sana a tus tropas en área.': 'Healing: heals your troops in an area.', 'Rayo: daño enorme en un punto.': 'Lightning: huge damage on one spot.', 'Maldición: daño continuo durante unos segundos.': 'Curse: damage over a few seconds.', 'Escudo: tus tropas reciben la mitad de daño.': 'Shield: your troops take half damage.', 'Terremoto: daña y derriba en un área grande.': 'Earthquake: damages and knocks back in a large area.',
  'Por el campo hay 7 diamantes. La primera tropa que pasa por encima de uno lo gana para su ejército. Se usa una vez: púlsalo en la barra de la izquierda y luego el punto del mapa. Los de ataque dañan al enemigo; los de defensa ayudan a tus tropas.': 'There are 7 diamonds on the field. The first unit to walk over one wins it for its army. Each can be used once: tap it on the left bar and then the spot on the map. Attack diamonds hurt the enemy; defense diamonds help your troops.',
  // portada y menús
  'Jugar': 'Play', 'Editor de mapas': 'Map editor', 'Cómo se juega': 'How to play', '← Volver a la posada': '← Back to the inn',
  'Crear partida': 'Create game', 'Unirse': 'Join', 'Unirse a una partida': 'Join a game',
  '¿Contra quién?': 'Against whom?', 'Bots': 'Bots', 'Jugador en este dispositivo': 'Player on this device', 'Jugador en línea': 'Online player',
  'Lucha contra un ejército dirigido por un bot.': 'Fight an army led by a bot.', 'Os turnáis en la misma pantalla (Tab cambia de jugador).': 'Take turns on the same screen (Tab switches player).',
  'Comparte un código de sala con tu rival.': 'Share a room code with your rival.',
  'Elige el modo de juego': 'Choose the game mode', 'Modo de juego': 'Game mode', 'Elige los ejércitos': 'Choose the armies', 'Escenario y opciones': 'Map and options', 'Composición del ejército': 'Army composition',
  'Modo': 'Mode', 'Ejércitos': 'Armies', 'Escenario': 'Map', 'Composición': 'Army',
  'Tu ejército': 'Your army', 'Ejército rival (bot)': 'Rival army (bot)', 'Ejército del Jugador 1': 'Player 1 army', 'Ejército del Jugador 2': 'Player 2 army',
  'Tu rival elegirá su ejército al unirse a la sala.': 'Your rival will choose their army when joining.',
  'Siguiente': 'Next', '¡A la batalla!': 'To battle!', 'Crear sala en línea': 'Create online room', 'Listo': 'Ready',
  'Dificultad del bot': 'Bot difficulty', 'Presupuesto de tropas': 'Troop budget', 'Duración máxima': 'Time limit',
  '1 jugador contra un bot': '1 player vs bot', '2 jugadores en este dispositivo': '2 players on this device', '2 jugadores en línea': '2 online players',
  'Fácil': 'Easy', 'Normal': 'Normal', 'Difícil': 'Hard', 'Experto': 'Expert', '5 minutos': '5 minutes', '10 minutos': '10 minutes', '15 minutos': '15 minutes', 'Sin límite': 'No limit',
  'Puedes crear tus propios escenarios con el ': 'You can create your own maps with the ', 'editor de mapas': 'map editor', 'Creado por ti': 'Made by you',
  'Composición recomendada': 'Recommended army', 'Completar': 'Complete', 'Vaciar': 'Clear', 'Después podrás colocar tus tropas en tu zona de despliegue.': 'Then you will place your troops in your deployment zone.',
  'Gratis': 'Free', 'Obligatorio y gratuito. Si muere, pierdes la partida.': 'Mandatory and free. If it dies, you lose.',
  'Pásale este código a tu rival:': 'Give this code to your rival:', 'Copiar código': 'Copy code', 'Esperando a que se una tu rival…': 'Waiting for your rival to join…',
  'Escribe el código de sala que te ha dado tu rival:': 'Type the room code your rival gave you:', 'Conectando con el servidor…': 'Connecting to the server…',
  'Partida en línea': 'Online game', 'Esperando al anfitrión…': 'Waiting for the host…', 'Elige tu ejército': 'Choose your army', 'Reintentar': 'Retry',
  'Entendido': 'Got it', 'Preparando el campo de batalla…': 'Preparing the battlefield…',
  // modos
  'Destrucción total': 'Total Annihilation', 'Captura de bandera': 'Capture the Flag', 'Asesinato del general': 'Kill the General',
  'Elimina por completo al ejército rival.': 'Wipe out the rival army.', 'Roba la bandera enemiga y llévala a tu base.': 'Steal the enemy flag and bring it to your base.',
  'Mata al general enemigo y protege al tuyo.': 'Kill the enemy general and protect yours.',
  // razas
  'Humanos': 'Humans', 'Elfos': 'Elves', 'Enanos': 'Dwarves', 'Orcos': 'Orcs', 'Gnomos': 'Gnomes', 'Bestiales': 'Beastfolk', 'Silvanos': 'Sylvans',
  // tropas
  'Infantería': 'Infantry', 'Lanceros': 'Spearmen', 'Caballería': 'Cavalry', 'Arqueros': 'Archers', 'Arcanistas': 'Arcanists', 'Artillería': 'Artillery', 'Colosos': 'Colossi', 'General': 'General',
  'Línea de batalla versátil.': 'Versatile battle line.', 'Frenan cargas. Letales contra caballería.': 'Stop charges. Deadly against cavalry.', 'Rápida. Cargas por los flancos.': 'Fast. Flank charges.',
  'Disparan a gran distancia. Frágiles de cerca.': 'Long-range shots. Fragile up close.', 'Un hechicero solitario: proyectiles arcanos de área que ignoran armadura.': 'A lone sorcerer: area arcane bolts that ignore armour.',
  'Gran alcance y daño de área. Indefensa de cerca.': 'Long range, area damage. Helpless up close.', 'Gigante que arrasa varias filas de un golpe.': 'A giant that smashes several ranks at once.',
  // batalla
  'Despliegue': 'Deployment', 'Despliegue inicial': 'Initial deployment', '¡A la batalla!': 'To battle!', 'Listo: turno del Jugador 2': 'Ready: Player 2 turn',
  'PAUSA TÁCTICA': 'TACTICAL PAUSE', ' — da órdenes con calma y pulsa ': ' — give orders calmly and press ', ' para reanudar': ' to resume',
  'Órdenes': 'Orders', 'Colocar resto': 'Place the rest', 'Colocar': 'Place', 'Da las órdenes': 'Give your orders', '▶ PAUSADO': '▶ PAUSED', 'El rival usa': 'The enemy uses', 'Da las órdenes y pulsa aquí para empezar': 'Give your orders and tap here to start', 'No hay tropas tuyas de ese tipo en esa zona.': 'None of your troops of that type are in that area.', 'Tu infantería en la zona elegida recibe la mitad de daño unos segundos.': 'Your infantry in the chosen area takes half damage for a few seconds.', 'Tus lanceros en la zona elegida golpean más fuerte unos segundos.': 'Your spearmen in the chosen area hit harder for a few seconds.', 'Tu caballería en la zona elegida corre mucho más y carga con más fuerza.': 'Your cavalry in the chosen area runs much faster and charges harder.', 'Tus colosos en la zona elegida golpean el suelo: dañan y apartan a los enemigos cercanos.': 'Your colossi in the chosen area slam the ground: they damage and push back nearby enemies.', 'Demasiado lejos: tus tropas deben estar a distancia de ataque del enemigo.': 'Too far: your troops must be within attack range of the enemy.', 'No hay enemigos cerca de esas tropas: el escudo se desperdiciaría.': 'No enemies near those troops: the shield would be wasted.', 'PAUSA': 'PAUSED', 'Formación': 'Formation', 'Postura': 'Stance', '➜ Mover': '➜ Move', '⚔ Atacar': '⚔ Attack', '■ Detener': '■ Stop', '★ Habilidad': '★ Ability',
  'Línea': 'Line', 'Bloque': 'Block', 'Columna': 'Column', 'Dispersa': 'Loose', 'Agresiva': 'Aggressive', 'Defensiva': 'Defensive', 'Mantener': 'Hold',
  'Elige en el mapa a dónde deben ir (Esc para cancelar)': 'Pick where they should go on the map (Esc to cancel)', 'Elige la unidad enemiga a la que atacar (Esc para cancelar)': 'Pick the enemy unit to attack (Esc to cancel)',
  'Selecciona unidades con el clic izquierdo · Espacio: pausa táctica': 'Select units with left click · Space: tactical pause',
  'Selecciona tus unidades y recolócalas con clic derecho dentro de tu zona azul.': 'Select your units and move them with right click inside your blue zone.',
  'Controles': 'Controls', 'Cerrar': 'Close', '¿Abandonar la batalla?': 'Leave the battle?', 'La partida se dará por perdida.': 'The game will count as lost.',
  'Seguir luchando': 'Keep fighting', 'Abandonar': 'Leave', '¡VICTORIA!': 'VICTORY!', 'DERROTA': 'DEFEAT', 'EMPATE': 'DRAW', 'Ver el campo': 'View the field', 'Repetir': 'Play again', 'Menú principal': 'Main menu',
  'Bajas sufridas': 'Casualties', 'Valor superviviente': 'Surviving value', 'Duración': 'Duration', 'valor': 'value', 'banderas': 'flags', 'contra': 'vs',
  'en base': 'at base', 'ROBADA': 'STOLEN', '¡Tu general está en peligro!': 'Your general is in danger!', 'Rival': 'Rival',
  'Conexión perdida': 'Connection lost', 'El otro jugador ha abandonado la partida.': 'The other player has left the game.',
  // editor
  'Nuevo': 'New', 'Abrir': 'Open', 'Guardar': 'Save', 'Exportar': 'Export', 'Importar': 'Import', '↶ Deshacer': '↶ Undo', '▶ Probar': '▶ Test', '🗑 Eliminar': '🗑 Delete',
  'Herramienta': 'Tool', 'Pincel': 'Brush', 'Tamaño': 'Size', 'Intensidad': 'Strength', '▲ Subir': '▲ Raise', '▼ Bajar': '▼ Lower', '▬ Allanar': '▬ Flatten', '≈ Suavizar': '≈ Smooth',
  '🖌 Suelo': '🖌 Ground', '🌲 Colocar': '🌲 Place', '✋ Editar obj.': '✋ Edit obj.', '✖ Borrar obj.': '✖ Delete obj.', '⚑ Zonas': '⚑ Zones', 'Tipo de suelo': 'Ground type', 'Objeto': 'Object', 'Escala': 'Scale', 'Variación': 'Variation', 'Zonas': 'Zones',
};
export function tr(s) {
  if (lang === 'es' || typeof s !== 'string') return s;
  if (EN[s]) return EN[s];
  // patrones con números
  let m;
  if ((m = s.match(/^(\d+) \/ (\d+) puntos$/))) return `${m[1]} / ${m[2]} points`;
  if ((m = s.match(/^(\d+) puntos$/))) return `${m[1]} points`;
  if ((m = s.match(/^Composición · Jugador (\d)$/))) return `Army · Player ${m[1]}`;
  if ((m = s.match(/^Despliegue · Jugador (\d)$/))) return `Deployment · Player ${m[1]}`;
  if ((m = s.match(/^👤 Jugador (\d)$/))) return `👤 Player ${m[1]}`;
  if ((m = s.match(/^¡GANA EL JUGADOR (\d)!$/))) return `PLAYER ${m[1]} WINS!`;
  if (/\bsalud \d/.test(s)) return s.replace(/integrantes?/, w => w === 'integrante' ? 'unit' : 'units').replace('salud', 'health').replace('ataque', 'attack').replace('defensa', 'defense').replace('velocidad', 'speed').replace('alcance', 'range').replace('liderazgo', 'leadership').replace('recarga', 'cooldown');
  return s;
}
