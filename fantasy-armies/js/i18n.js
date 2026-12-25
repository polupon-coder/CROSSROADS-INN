// Idioma de la interfaz (español / inglés). Los textos se escriben en español en el código y se
// traducen al pintarlos con tr(). Si falta una traducción, se muestra el texto en español.
let lang = 'es';
try { lang = localStorage.getItem('fa_idioma') || ((navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en'); } catch (e) {}
export function idioma() { return lang; }
export function cambiarIdioma(l) { lang = l; try { localStorage.setItem('fa_idioma', l); } catch (e) {} document.documentElement.lang = l; }

const EN = {
  'Las tropas enemigas se ven siempre en todo el mapa.': 'Enemy troops are always visible across the whole map.',
  'El terreno': 'Terrain',
  'Altura: desde arriba los arqueros, magos y cañones disparan un 20% más lejos y hacen hasta un 32% más de daño (+4% por metro). Disparar cuesta arriba resta un 12%. En cuerpo a cuerpo, quien golpea desde arriba hace +15%.': 'Height: from above, archers, mages and cannons shoot 20% farther and deal up to 32% more damage (+4% per metre). Shooting uphill deals 12% less. In melee, striking from above deals +15%.',
  'Bosque: las flechas fallan un 35% más y los hechizos hacen un 20% menos. Los silvanos defienden un 20% mejor entre árboles.': 'Forest: arrows miss 35% more and spells deal 20% less. Sylvans defend 20% better among trees.',
  'Casas: una casa intacta entre el tirador y tus tropas las cubre: las flechas hacen un 55% menos y los hechizos un 40% menos. Las explosiones de cañón y magia derriban las casas y la cobertura desaparece.': 'Houses: an intact house between the shooter and your troops covers them: arrows deal 55% less and spells 40% less. Cannon and magic explosions knock houses down and the cover is lost.',
  'Puentes y vados: quien combate sobre un puente o con el agua por las rodillas defiende un 30% peor y golpea un 15% más flojo. Cruza rápido o espera al enemigo al otro lado.': 'Bridges and fords: units fighting on a bridge or knee-deep in water defend 30% worse and strike 15% weaker. Cross fast or wait for the enemy on the other side.',
  'Caminos aceleran la marcha; pantano y roca la frenan; el agua profunda y la lava solo se cruzan por puentes.': 'Roads speed up marching; swamp and rock slow it down; deep water and lava can only be crossed by bridges.',
  'No tendría efecto': 'It would have no effect', 'Entendido': 'Got it', 'Ataques especiales': 'Special attacks',
  'Ninguna de tus tropas está herida en esa zona.': 'None of your troops is wounded in that area.', 'No hay tropas tuyas en esa zona para proteger.': 'There are none of your troops in that area to protect.',
  'No hay enemigos en esa zona: el diamante se desperdiciaría.': 'There are no enemies in that area: the diamond would be wasted.', 'No hay enemigos en esa zona: el ataque se desperdiciaría.': 'There are no enemies in that area: the attack would be wasted.',
  'Tus tropas de ese tipo no están combatiendo ahora.': 'Your troops of that type are not fighting right now.', 'Tu caballería está parada: dale una orden de mover o atacar primero.': 'Your cavalry is standing still: give it a move or attack order first.',
  'No hay enemigos junto a tus colosos.': 'There are no enemies next to your colossi.', 'Aún se está recargando.': 'It is still recharging.',
  'vida': 'health', 'Diamantes': 'Diamonds', 'Ataque': 'Attack', 'Defensa': 'Defense',
  'Rubí de fuego': 'Fire Ruby', 'Zafiro de escarcha': 'Frost Sapphire', 'Esmeralda vital': 'Life Emerald', 'Topacio del rayo': 'Lightning Topaz', 'Amatista maldita': 'Cursed Amethyst', 'Diamante protector': 'Warding Diamond', 'Ónice sísmico': 'Seismic Onyx', 'La bandera del torreón ha caído.': "The keep's banner has fallen.", 'El asalto se ha estrellado contra las murallas.': 'The assault has broken against the walls.', 'Atacar': 'Attack', 'Defender': 'Defend', 'Tu fortaleza': 'Your fortress', 'Ejército atacante (bot)': 'Attacking army (bot)', 'Has conseguido': 'You got', 'El rival consigue': 'The enemy gets', 'Los goblins roban': 'The goblins steal', 'Tu general usa': 'Your general uses', 'El general enemigo usa': 'The enemy general uses',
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
  'Ejércitos rivales (bots)': 'Rival armies (bots)', 'Ejército eliminado': 'Army eliminated', 'contra 1': 'vs 1', 'contra 2': 'vs 2', 'contra 3': 'vs 3', 'contra 4': 'vs 4', 'contra 5': 'vs 5', 'contra 6': 'vs 6',
  'Último ejército en pie.': 'Last army standing.', 'Todos los ejércitos han sido aniquilados.': 'All armies have been wiped out.', 'Tiempo agotado. Empate en valor de tropas.': 'Time is up. Tie in troop value.',
  'Tu ejército': 'Your army', 'Ejército rival (bot)': 'Rival army (bot)', 'Ejército del Jugador 1': 'Player 1 army', 'Ejército del Jugador 2': 'Player 2 army',
  'Tu rival elegirá su ejército al unirse a la sala.': 'Your rival will choose their army when joining.',
  'Siguiente': 'Next', '¡A la batalla!': 'To battle!', 'Crear sala en línea': 'Create online room', 'Listo': 'Ready',
  'Dificultad del bot': 'Bot difficulty', 'Presupuesto de tropas': 'Troop budget', 'Duración máxima': 'Time limit',
  '1 jugador contra un bot': '1 player vs bot', '2 jugadores en este dispositivo': '2 players on this device', '2 jugadores en línea': '2 online players',
  'Fácil': 'Easy', 'Normal': 'Normal', 'Difícil': 'Hard', 'Experto': 'Expert', '5 minutos': '5 minutes', '10 minutos': '10 minutes', '15 minutos': '15 minutes', 'Sin límite': 'No limit',
  'Puedes crear tus propios escenarios con el ': 'You can create your own maps with the ', 'editor de mapas': 'map editor', 'Creado por ti': 'Made by you',
  'Composición recomendada': 'Recommended army', 'Completar': 'Complete', 'Completar ejército': 'Complete army', 'Gráfica': 'Chart', 'Vaciar': 'Clear', 'Después podrás colocar tus tropas en tu zona de despliegue.': 'Then you will place your troops in your deployment zone.',
  'Gratis': 'Free', 'Obligatorio y gratuito. Si muere, pierdes la partida.': 'Mandatory and free. If it dies, you lose.',
  'Pásale este código a tu rival:': 'Give this code to your rival:', 'Copiar código': 'Copy code', 'Tú': 'You', 'Jugador': 'Player', 'Eligiendo…': 'Choosing…', 'Esperando jugadores…': 'Waiting for players…', 'jugador desconectado': 'player disconnected', 'despliegue terminado': 'deployment finished', 'Jugadores en línea': 'Online players', 'Partida cancelada': 'Match cancelled', 'La batalla ha empezado sin ti.': 'The battle started without you.', 'El anfitrión ha abandonado la partida.': 'The host has left the match.', 'El anfitrión se ha desconectado.': 'The host has disconnected.', 'Esperando a que los rivales terminen su despliegue…': 'Waiting for your rivals to finish deploying…', 'puntos': 'points', 'Esperando a que se una tu rival…': 'Waiting for your rival to join…',
  'Escribe el código de sala que te ha dado tu rival:': 'Type the room code your rival gave you:', 'Conectando con el servidor…': 'Connecting to the server…',
  'Partida en línea': 'Online game', 'Esperando al anfitrión…': 'Waiting for the host…', 'Elige tu ejército': 'Choose your army', 'Reintentar': 'Retry',
  'Entendido': 'Got it', 'Preparando el campo de batalla…': 'Preparing the battlefield…',
  // modos
  'Destrucción total': 'Total Annihilation', 'Asalto a la fortaleza': 'Fortress Assault', 'Asesinato del general': 'Kill the General',
  'Elimina por completo al ejército rival.': 'Wipe out the rival army.', 'Derriba sus puertas y captura la bandera del torreón.': 'Break down its gates and capture the keep flag.',
  'Elige tu ejército y asalta la fortaleza de una raza: foso, murallas con arqueros, torres de defensa, puertas que derribar, una ciudad interior y su guarnición.': 'Pick your army and storm a race\'s fortress: moat, walls with archers, defence towers, gates to break, an inner city and its garrison.',
  'Prima el asedio: artillería y colosos contra la piedra, infantería contra las puertas.': 'Siege matters: artillery and colossi against stone, infantry against the gates.',
  'Capturar la bandera del torreón: llegar hasta ella y aguantar 3 segundos sin defensores al lado.': 'Capture the keep flag: reach it and hold for 3 seconds with no defenders beside it.',
  'Eliminar a toda la guarnición (los arqueros de las murallas no cuentan).': 'Wipe out the whole garrison (wall archers do not count).',
  'Si tu ejército cae o se agota el tiempo, la fortaleza resiste.': 'If your army falls or time runs out, the fortress holds.',
  '¡Has tomado la fortaleza!': 'You have taken the fortress!', '¡La guarnición ha caído!': 'The garrison has fallen!',
  'Tu ejército ha caído ante las murallas.': 'Your army has fallen before the walls.', 'Tiempo agotado: la fortaleza ha resistido el asedio.': 'Time is up: the fortress has withstood the siege.',
  '¡Puerta derribada!': 'Gate broken!', '¡Torre derribada!': 'Tower destroyed!', '¡Brecha en la muralla!': 'The wall is breached!',
  'Tus tropas rodean la bandera': 'Your troops surround the flag', 'El enemigo rodea tu bandera': 'The enemy surrounds your flag', '¡Has capturado la bandera!': 'You have captured the flag!', 'El enemigo ha capturado tu bandera.': 'The enemy has captured your flag.', 'Fortaleza a asaltar': 'Fortress to storm', 'Fortaleza': 'Fortress',
  'plaza': 'square', 'bandera': 'flag', 'Subir': 'Climb', '¡Aceite hirviendo!': 'Boiling oil!', 'asalto': 'assault', 'puerta': 'gate',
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
  'Seguir luchando': 'Keep fighting', 'Abandonar': 'Leave', '¡VICTORIA!': 'VICTORY!', 'DERROTA': 'DEFEAT', 'EMPATE': 'DRAW', 'Ver el campo': 'View the field', 'Repetir': 'Play again', 'Repetición': 'Replay', 'Menú principal': 'Main menu',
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
  if ((m = s.match(/^Turno del Jugador (\d)$/))) return `Player ${m[1]}'s turn`;
  if ((m = s.match(/^👤 Jugador (\d)$/))) return `👤 Player ${m[1]}`;
  if ((m = s.match(/^¡GANA EL JUGADOR (\d)!$/))) return `PLAYER ${m[1]} WINS!`;
  if (/\bsalud \d/.test(s)) return s.replace(/integrantes?/, w => w === 'integrante' ? 'unit' : 'units').replace('salud', 'health').replace('ataque', 'attack').replace('defensa', 'defense').replace('velocidad', 'speed').replace('alcance', 'range').replace('liderazgo', 'leadership').replace('recarga', 'cooldown');
  return s;
}
