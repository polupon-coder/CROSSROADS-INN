// Hacia dónde mira cada modelo tal como viene en su archivo (+x, -x, +z, -z).
// El juego gira cada modelo para que su frente quede en +z.
const F = {
  bestiales: { arquero: '+x', artilleria: '+z', caballeria: '+z', general: '+x', golem: '+x', infanteria: '+x', lancero: '+x', mago: '+x' },
  elfos:     { arquero: '+x', artilleria: '-z', caballeria: '-z', general: '+x', golem: '+x', infanteria: '+x', lancero: '+x', mago: '+x' },
  enanos:    { arquero: '+x', artilleria: '+x', caballeria: '+x', general: '+x', golem: '+x', infanteria: '+x', lancero: '+x', mago: '+x' },
  gnomos:    { arquero: '+x', artilleria: '-z', caballeria: '+x', general: '+x', golem: '+x', infanteria: '+x', lancero: '+x', mago: '+x' },
  humanos:   { arquero: '+x', artilleria: '-z', caballeria: '-z', general: '+x', golem: '+x', infanteria: '+z', lancero: '+x', mago: '+x' },
  orcos:     { arquero: '+z', artilleria: '-z', caballeria: '+z', general: '+x', golem: '+z', infanteria: '+z', lancero: '+z', mago: '+x' },
  silvanos:  { arquero: '+x', artilleria: '+x', caballeria: '+z', general: '+z', golem: '+x', infanteria: '+x', lancero: '+x', mago: '+x' },
};
const GIRO = { '+z': 0, '+x': -Math.PI / 2, '-z': Math.PI, '-x': Math.PI / 2 };

export function giroModelo(clave) {
  const [raza, tipo] = clave.split('_');
  return GIRO[(F[raza] && F[raza][tipo]) || '+z'];
}
