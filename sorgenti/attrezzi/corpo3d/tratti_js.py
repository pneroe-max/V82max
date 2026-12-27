# i tratti disegnati in tratti.py, appoggiati alla pelle → dati/tratti.json e il modulo dell'app con tutto il modello
import pickle, json, sys, numpy as np; from esporta import tratti3; P, Q = pickle.load(open('dati/corpo.pkl', 'rb')); t = tratti3(P, Q); json.dump(t, open('dati/tratti.json', 'w'), separators=(',', ':')); print(len(t), 'tratti', len(json.dumps(t, separators=(',', ':'))), 'byte')
m = json.load(open('dati/modello.json')); m['tratti'] = t
js = """// ============================================================
// MODELLO — il corpo delle figure in movimento, in numeri. Mezza maglia di
// pelle, le carte dei muscoli distese in piano, quanto ogni osso muove ogni
// punto, e i muscoli come fasci di fibre (spezzate con la loro larghezza).
// Il corpo viene da MakeHuman e i pesi delle ossa da Anny (NAVER), dati di
// pubblico dominio (CC0 1.0); i muscoli sono disegnati per quest'app.
// File generato: non si modifica a mano (attrezzi/corpo3d).
// ============================================================
const MODELLO3 = """ + json.dumps(m, separators=(',', ':'), ensure_ascii=False) + ';\n'
out = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/v8e/src/19_modello.js'; open(out, 'w').write(js); print('modulo', len(js) // 1024, 'KB')
