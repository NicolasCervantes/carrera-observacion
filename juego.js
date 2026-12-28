/* Reglas y pistas del juego. Lo usan la página (navegador) y el servidor (Node). */
(function (raiz) {
  // La lista va en el orden de la carrera. on: true = se juega, false = de reserva.
  const PISTAS = [
    { id: 'comedor', on: true, lugar: 'Comedor', verso: 'Muchas patas y no camino,\nmuchos puestos y no soy bus.\nAquí se canta el cumpleaños\ny alguien apaga la luz.', ayuda: 'Primer piso. Una mesa, sus sillas y la familia completa.' },
    { id: 'menor', on: true, lugar: 'Habitación del hijo menor', verso: 'Aquí duerme el menor de la casa,\nde barba muy bien cuidada.\nPueden darle todos los abrazos,\n¡pero la barba no se toca para nada!', ayuda: 'Segundo piso. Pregunten a quién no le gusta que le toquen la barba.' },
    { id: 'lavanderia', on: true, lugar: 'Zona de lavandería', verso: 'Me trago la ropa sucia,\nle doy vueltas sin parar.\nA veces devuelvo una media\ny la otra no va a regresar.', ayuda: 'Primer piso. Aquí se lava la ropa.' },
    { id: 'tv2', on: true, lugar: 'Estudio de televisión del segundo piso', verso: 'Tengo un gemelo aquí en la casa,\npero él abajo se quedó.\nSuban a ver la misma novela\ny pregunten quién se durmió.', ayuda: 'Segundo piso. Tiene una pantalla y muchos pierden el control.' },
    { id: 'cocina', on: true, lugar: 'Cocina', verso: 'Tengo frío y tengo fuego\na pocos pasos los dos.\nHoy la reina aquí no trabaja:\n¡que cocine otro, por favor!', ayuda: 'Primer piso. El frío es la nevera y el fuego, la estufa.' },
    { id: 'banomenor', on: true, lugar: 'Baño del hijo menor', verso: 'Entra con sol y sale con luna,\nla espera ya es tradición.\n¿Qué hace el menor ahí tanto rato?\nNadie conoce la explicación.', ayuda: 'Segundo piso. Donde el hijo menor se demora más que nadie.' },
    { id: 'pergola', on: true, lugar: 'Pérgola', verso: 'Tengo techo y no soy cuarto,\nme entra el aire sin tocar.\nUnos vienen a hacer fuerza\ny otros vienen a charlar.', ayuda: 'Primer piso. Tiene gimnasio y también una sala.' },
    { id: 'mayor', on: true, lugar: 'Habitación del hijo mayor', verso: 'Hay zapatos para un ciempiés\ny juegos para un año entero.\nAquí duerme el hijo preferido,\no eso dice él, que nació primero.', ayuda: 'Segundo piso. El cuarto donde están todos los zapatos y los juegos.' },
    { id: 'huespedes', on: true, lugar: 'Cuarto de huéspedes', verso: 'Mi cama no tiene dueño fijo:\nhoy es de un primo, mañana no sé.\nSoy el hotel de la familia\ny el desayuno es gratis también.', ayuda: 'Primer piso. Aquí duerme quien viene a quedarse.' },
    { id: 'oficina', on: true, lugar: 'Oficina de papá', verso: 'Aquí el rey de la casa trabaja\nentre papeles y algún llamado.\nPero hoy la jefa es otra\ny él también está invitado.', ayuda: 'Primer piso. Aquí trabaja papá.' },
    { id: 'principal', on: true, lugar: 'Habitación principal', verso: 'Aquí descansa la reina de hoy,\nla que cumple y la que manda.\nBusquen donde sueña bonito\ny donde deja su almohada.', ayuda: 'Segundo piso. Es el cuarto de la cumpleañera.' },
    { id: 'sala', on: false, lugar: 'Sala', verso: 'Me visto elegante para la visita,\nme llenan de cojines y conversación.\nNadie duerme en mí de noche,\naunque la siesta es otra cuestión.', ayuda: 'Primer piso, bajo techo. Aquí se sientan las visitas.' },
    { id: 'tv1', on: false, lugar: 'Estudio de televisión del primer piso', verso: 'Mi gemelo vive en las alturas,\nyo tengo los pies en el suelo.\nMandan en mí unos botones\nque siempre se pierden primero.', ayuda: 'Primer piso. Tiene una pantalla y no hay que subir.' },
    { id: 'banosocial', on: false, lugar: 'Baño cerca a la sala', verso: 'No tengo dueño ni cama al lado,\nsirvo al que llega y al que se va.\n“¿Me presta un momentico?”, dicen,\ny en la sala lo oyen quizás.', ayuda: 'Primer piso. El baño que usan las visitas.' },
    { id: 'banohuespedes', on: false, lugar: 'Baño del cuarto de huéspedes', verso: 'Para llegar a mí se cruza\nun cuarto que cambia de dueño.\nQuien viene de paso se baña aquí\ny luego se va con su sueño.', ayuda: 'Primer piso. Está dentro del cuarto de huéspedes.' },
    { id: 'banomayor', on: false, lugar: 'Baño del hijo mayor', verso: 'El hijo preferido también se baña,\naunque presuma de ser perfecto.\nDejen los zapatos en la puerta\ny busquen cerca del espejo.', ayuda: 'Segundo piso. El baño del dueño de los zapatos y los juegos.' },
    { id: 'banoprincipal', on: false, lugar: 'Baño principal', verso: 'Aquí se arregla la cumpleañera\ny sale lista para brillar.\nEl rey de la casa también se peina,\nsi le dejan algún lugar.', ayuda: 'Segundo piso. Es el baño de los papás.' }
  ];
  const txt = (x, n) => String(x == null ? '' : x).slice(0, n);
  const limpiaLista = l => (Array.isArray(l) ? l : []).slice(0, 40).map((p, i) => ({ id: txt(p && p.id, 30) || 'p' + i, on: !!(p && p.on), lugar: txt(p && p.lugar, 80), verso: txt(p && p.verso, 500), ayuda: txt(p && p.ayuda, 300) }));
  // f: inicio, busca (todos buscan), vuelvan (alguien dio listo), fin
  const nuevo = lista => ({ v: 1, f: 'inicio', n: 0, ay: false, hall: [], t0: 0, t1: 0, lista: limpiaLista(lista || PISTAS) });
  const limpia = s => { const b = nuevo(s && s.lista); if (!s) return b; const t = b.lista.filter(p => p.on).length;
    b.v = Math.max(1, Math.floor(+s.v) || 1); b.f = ['inicio', 'busca', 'vuelvan', 'fin'].includes(s.f) && t ? s.f : 'inicio';
    b.n = Math.min(Math.max(0, Math.floor(+s.n) || 0), Math.max(0, t - 1)); b.ay = !!s.ay; b.t0 = +s.t0 || 0; b.t1 = +s.t1 || 0;
    b.hall = (Array.isArray(s.hall) ? s.hall : []).slice(0, 40).map(x => txt(x, 20)); return b; };
  const activas = s => s.lista.filter(p => p.on);
  // Cambia el estado. Devuelve true si algo cambió. quien: nombre de quien actúa.
  const aplica = (s, a, quien) => {
    const t = activas(s).length, y = Date.now(), esta = a.n === undefined || a.n === s.n;
    switch (a.t) {
      case 'empezar': if (s.f !== 'inicio' || !t) return false; Object.assign(s, { f: 'busca', n: 0, ay: false, hall: [], t0: y, t1: 0 }); break;
      case 'listo': if (s.f !== 'busca' || !esta) return false; s.hall[s.n] = txt(quien, 20); s.f = 'vuelvan'; break;
      case 'ayuda': if (s.f !== 'busca' || s.ay || !esta) return false; s.ay = true; break;
      case 'siguiente': if (s.f !== 'vuelvan' || !esta) return false; if (s.n >= t - 1) { s.f = 'fin'; s.t1 = y; } else { s.n++; s.ay = false; s.f = 'busca'; } break;
      case 'atras': if (s.f === 'vuelvan') { s.f = 'busca'; s.hall.length = s.n; } else if (s.f === 'fin') { s.f = 'vuelvan'; s.t1 = 0; } else if (s.f === 'busca' && s.n) { s.n--; s.ay = false; s.f = 'vuelvan'; } else if (s.f === 'busca') s.f = 'inicio'; else return false; break;
      case 'reiniciar': Object.assign(s, { f: 'inicio', n: 0, ay: false, hall: [], t0: 0, t1: 0 }); break;
      case 'lista': { const l = limpiaLista(a.lista); if (s.f === 'inicio') s.lista = l; else for (const p of s.lista) { const q = l.find(x => x.id === p.id); if (q) Object.assign(p, { lugar: q.lugar, verso: q.verso, ayuda: q.ayuda }); } break; }
      default: return false;
    }
    s.v++; return true;
  };
  // Lo que ven los celulares: solo la pista actual, sin el lugar ni las que siguen.
  const publica = (s, nombres) => { const l = activas(s), p = s.f === 'busca' ? l[s.n] : null;
    return { f: s.f, n: s.n, total: l.length, verso: p ? p.verso : '', ay: s.ay, ayuda: p && s.ay ? p.ayuda : '', hall: s.hall, t0: s.t0, t1: s.t1, ahora: Date.now(), nombres: nombres || [] }; };
  const J = { PISTAS, nuevo, limpia, limpiaLista, activas, aplica, publica };
  if (typeof module === 'object' && module.exports) module.exports = J; else raiz.Juego = J;
})(this);
