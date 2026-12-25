// Dati finti con la forma vera: scheda e diete della consegna, 4 settimane e mezza di sedute, peso di 6 settimane
const fs = require('fs'), path = require('path');
const P = 'v8tracker_';
// la scheda e le diete sono quelle della cartella consegne del sito (nel repo sta due cartelle sopra)
const cartella = [path.join(__dirname, '..', 'sito', 'consegne'), path.join(__dirname, '..', '..', 'consegne')].find(d => fs.existsSync(d));
const primo = fs.readdirSync(cartella).find(f => /\.json$/.test(f) && /massa_m1/.test(fs.readFileSync(path.join(cartella, f), 'utf8')));
const cons = JSON.parse(fs.readFileSync(path.join(cartella, primo), 'utf8'));
const G = 86400000;
const CARICHI = { Barbell_Full_Squat: 120, Barbell_Squat: 107.5, Romanian_Deadlift: 100, Split_Squat_with_Dumbbells: 20, Seated_Leg_Curl: 45, Standing_Dumbbell_Calf_Raise: 30, Side_Lateral_Raise: 10, Cable_Crunch: 35,
  'Barbell_Bench_Press_-_Medium_Grip': 100, 'Bench_Press_-_Powerlifting': 90, Bent_Over_Barbell_Row: 80, Standing_Military_Press: 55, 'Wide-Grip_Lat_Pulldown': 65, Cable_Rope_Overhead_Triceps_Extension: 25, 'EZ-Bar_Curl': 35,
  mf_panca_vol: 82.5, Incline_Dumbbell_Press: 30, Low_Cable_Crossover: 15, Dumbbell_Shoulder_Press: 24, 'One-Arm_Incline_Lateral_Raise': 8, 'Triceps_Pushdown_-_Rope_Attachment': 27.5, Standing_Dumbbell_Triceps_Extension: 22,
  Pullups: 0, Dumbbell_Incline_Row: 32, Seated_Cable_Rows: 60, 'Rope_Straight-Arm_Pulldown': 25, Face_Pull: 20, Incline_Dumbbell_Curl: 14, Hammer_Curls: 16,
  Barbell_Deadlift: 150, mf_stacco_bo: 135, Front_Barbell_Squat: 80, Barbell_Hip_Thrust: 110, Standing_Barbell_Calf_Raise: 80, Reverse_Crunch: 0 };
function registro(scheda, settimane, parziale, adesso) {
  const log = {}, dow = { LUN: 0, MAR: 1, MER: 2, GIO: 3, VEN: 4, SAB: 5, DOM: 6 };
  const oggi = new Date(adesso); oggi.setHours(0, 0, 0, 0); const lun = oggi.getTime() - ((oggi.getDay() + 6) % 7) * G;
  for (let w = 1; w <= settimane; w++) {
    log[w] = {};
    scheda.days.forEach((d, di) => {
      if (w === settimane && di >= parziale) return;
      const inizio = lun - (settimane - w) * 7 * G + dow[d.dayName] * G + 16.5 * 3600000, es = {};
      d.exercises.forEach((e, i) => {
        const id = e.ref, base = CARICHI[id] == null ? 20 : CARICHI[id], sale = w >= 4 && base > 0 ? (/Squat|Dead|Leg|Calf|Hip/.test(id) ? 5 : 2.5) : 0;
        const r = String(e.reps).split('-').map(Number), pos = [0, 0, 1, 9, 0, 1, 9][w] || 0;
        const rep = Math.min(r[1] || r[0], r[0] + pos);
        es[i] = { kg: String(base + sale), reps: Array.from({ length: e.sets }, (_, k) => String(k === e.sets - 1 && k > 0 ? Math.max(1, rep - (w % 2)) : rep)), rir: '2', sets_done: Array.from({ length: e.sets }, () => true) };
      });
      log[w][d.id] = { completato: true, startedAt: inizio, ts: inizio + (62 + w * 2 + di) * 60000, esercizi: es };
    });
  }
  return log;
}
module.exports = function (opz = {}) {
  const adesso = opz.adesso || Date.now(), m1 = cons.schede[0];
  const g = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'], peso = {}; let p = 80.0;
  const oggi = new Date(adesso), idx = (oggi.getDay() + 6) % 7;
  for (let w = 1; w <= 6; w++) {
    peso[w] = { media: 0, note: '' }; const v = [];
    ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'].forEach((d, i) => { if (w === 6 && i >= idx) return; if (i === 5 && w % 2) return; const x = Math.round((p + Math.sin(i * 1.7 + w) * .35) * 10) / 10; peso[w][d] = String(x); v.push(x); });
    if (!v.length) { delete peso[w]; continue; } peso[w].media = v.reduce((a, b) => a + b, 0) / v.length; p += .3;
  }
  const lun = new Date(adesso); lun.setHours(12, 0, 0, 0); lun.setDate(lun.getDate() - idx);
  return { P, data: Object.assign({
    custom_schedules: cons.schede, custom_diets: cons.diete, scheda_attiva: 'massa_m1', dieta_on: 'massa_on', dieta_off: 'massa_off', fase: 'massa', migrazione_v24: true,
    peso, peso_ancora: { settimana: 6, lunedi: lun.toISOString().slice(0, 10) }, sched_massa_m1: registro(m1, 5, 3, adesso), ultimo_backup: new Date(adesso - G).toISOString(), device_id: 'AAAA-BBBB', altezza: '180',
    archivio: [{ id: 'blk_1', programma: 'V8.3.4 · cut', storageKey: 'workouts', progId: 'main', creato: adesso - 60 * G, dal: adesso - 110 * G, al: adesso - 58 * G, sessioni: 38, serie: 690, tonnellaggio: 312400, vol: {}, log: {} }]
  }, opz.extra || {}) };
};
module.exports.registro = registro; module.exports.consegna = cons;
