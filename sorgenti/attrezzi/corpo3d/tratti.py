# I muscoli disegnati sul corpo a tratti: ogni tratto è una spezzata di punti sulla pelle con la sua mezza larghezza (mm)
# Viste piane: F davanti (x,y) · D dietro (x,y) · L di fianco da fuori (z,y) · S dall'alto (x,z)
# Viste attorno a un asse, più comode: C tronco (angolo, y) · K gamba (angolo, y) · A braccio (angolo, mm dalla spalla). Angolo 0 davanti (per il braccio: lato del bicipite), 90 fuori, 180 dietro, -90 dentro
# ten: quanto è tendine (bianco) all'inizio e alla fine · penna: gradi delle fibre rispetto al tratto · sopra: strato, chi è più in superficie copre gli altri · h: rilievo in mm · n: i tratti con lo stesso nome fanno un ventre solo · q: 2 tondo, 4 squadrato · fam: fra parenti il solco è leggero
T = []
def t(mus, punti, ten=(.1, .1), penna=0, sopra=0, h=5., n=None, q=2, fam=None): T.append(dict(mus=mus, p=punti, ten=ten, penna=penna, sopra=sopra, h=h, n=n or '_%d' % len(T), q=q, fam=fam or n or '_%d' % len(T)))
def V(l): return lambda a, b, w: (l, a, b, w)
F, D, L, S, C, K, A = (V(x) for x in 'FDLSCKA')
# ---------------- collo ----------------
t('', [F(12, 1492, 7), C(28, 1530, 12), C(62, 1585, 14), C(92, 1640, 12)], h=4)
# ---------------- trapezio: le fibre partono dalla colonna e si stringono sulla spina della scapola ----------------
for p in ([D(13, 1622, 9), D(36, 1575, 19), D(92, 1524, 24), D(168, 1500, 12)], [D(14, 1562, 17), D(66, 1513, 26), D(158, 1484, 14)], [D(12, 1503, 21), D(66, 1481, 26), D(142, 1470, 13)], [D(10, 1447, 23), D(58, 1446, 26), D(120, 1460, 12)], [D(9, 1391, 21), D(47, 1410, 29), D(100, 1452, 15)], [D(7, 1332, 20), D(36, 1376, 30), D(86, 1446, 14)], [D(5, 1262, 6), D(19, 1322, 14), D(62, 1414, 12)]): t('trapezi', p, ten=(.1, .1), h=5, n='trapezio', sopra=3)
# ---------------- deltoide ----------------
t('spallaA', [F(122, 1492, 11), F(188, 1474, 33), F(250, 1422, 33), A(64, 155, 11)], ten=(.1, .18), h=7, fam='deltoide', sopra=3)
t('spallaL', [S(192, 6, 20), S(236, 4, 34), S(272, 4, 36), A(88, 158, 11)], ten=(.1, .18), h=8, fam='deltoide', sopra=3)
t('spallaP', [D(120, 1474, 9), D(192, 1464, 30), D(250, 1418, 33), A(114, 155, 11)], ten=(.1, .18), h=7, fam='deltoide', sopra=3)
# ---------------- scapola: sottospinato, piccolo e grande rotondo ----------------
t('schiena', [D(50, 1428, 15), D(126, 1437, 24), D(212, 1438, 14)], ten=(.06, .16), h=5, n='sottospinato', fam='scapola', sopra=1)
t('schiena', [D(38, 1390, 20), D(124, 1405, 27), D(212, 1424, 14)], ten=(.06, .16), h=5, n='sottospinato', fam='scapola', sopra=1)
t('schiena', [D(34, 1348, 18), D(136, 1377, 21), D(212, 1408, 11)], ten=(.06, .16), h=5, fam='scapola', sopra=1)
t('schiena', [D(24, 1312, 16), D(130, 1346, 27), D(206, 1388, 14)], ten=(.06, .14), h=6, fam='scapola', sopra=1)
t('', [D(62, 1449, 4), D(110, 1464, 5), D(165, 1484, 7), D(204, 1499, 8)], ten=(.05, .05), h=2.5, n='spina', sopra=4)
# ---------------- petto ----------------
t('petto', [F(30, 1478, 12), F(108, 1467, 24), F(182, 1437, 20), F(236, 1402, 8)], ten=(.08, .16), h=5, n='petto alto', fam='petto', sopra=2)
for p in ([F(11, 1438, 21), F(94, 1431, 28), F(176, 1417, 22), F(236, 1398, 8)], [F(9, 1390, 25), F(92, 1388, 31), F(170, 1397, 24), F(235, 1394, 8)], [F(13, 1338, 23), F(90, 1342, 30), F(164, 1373, 22), F(231, 1389, 8)], [F(36, 1313, 9), F(100, 1314, 17), F(158, 1350, 16), F(222, 1384, 7)]): t('petto', p, ten=(.05, .16), h=8, n='petto basso', fam='petto', sopra=2)
# ---------------- addome: tre blocchi per lato ----------------
t('addome', [F(43, 1240, 36), F(42, 1224, 36)], ten=(.05, .05), h=6, q=4, fam='retto', sopra=1)
t('addome', [F(42, 1147, 34), F(42, 1140, 34)], ten=(.05, .05), h=6, q=4, fam='retto', sopra=1)
t('addome', [F(42, 1062, 34), F(37, 1005, 30), F(20, 944, 14)], ten=(.04, .07), h=5, q=4, fam='retto', sopra=1)
# ---------------- dentato e obliquo ----------------
for y in (1366, 1334, 1302, 1270, 1240): t('dentato', [C(106, y, 13), C(88, y - 13, 16), C(70, y - 30, 12), C(62, y - 39, 5)], ten=(0, .07), h=5, sopra=1, fam='dentato')
for p in ([C(84, 1282, 13), C(60, 1246, 19), C(38, 1212, 13)], [C(92, 1254, 15), C(63, 1206, 22), C(37, 1172, 16)], [C(102, 1230, 16), C(68, 1168, 25), C(38, 1128, 18)], [C(110, 1204, 16), C(77, 1144, 26), C(43, 1090, 17)], [C(112, 1176, 15), C(90, 1132, 24), C(61, 1088, 16)], [C(114, 1140, 13), C(99, 1123, 17), C(79, 1108, 11)]): t('obliqui', p, ten=(0, .16), h=4, n='obliquo')
# ---------------- gran dorsale: a ventaglio verso l'ascella ----------------
for p in ([D(14, 1290, 14), D(78, 1306, 27), D(158, 1340, 27), D(202, 1380, 12)], [D(26, 1246, 19), D(90, 1266, 28), D(160, 1318, 27), D(203, 1379, 12)], [D(46, 1196, 20), D(102, 1217, 28), D(148, 1290, 28), D(198, 1374, 12)], [D(70, 1156, 18), D(114, 1180, 23), C(113, 1250, 25), C(100, 1350, 12)], [D(98, 1134, 12), D(124, 1166, 17), C(108, 1228, 20), C(97, 1328, 11)]): t('dorsali', p, ten=(.13, .08), h=6, n='dorsale', sopra=2)
t('lombari', [D(22, 1072, 12), D(33, 1140, 22), D(31, 1215, 19), D(22, 1278, 8)], ten=(.06, .06), h=5)
# ---------------- bacino ----------------
t('', [D(18, 1078, 10), D(70, 1094, 11), D(112, 1108, 11), C(92, 1109, 11), C(62, 1090, 11), C(44, 1052, 11), F(86, 1002, 11), F(48, 958, 11), F(16, 930, 11)], ten=(.02, .02), h=2.6, n='cintura', sopra=4)
for p in ([D(50, 1062, 13), D(100, 1040, 26), D(154, 990, 16)], [D(32, 1030, 24), D(92, 1002, 34), D(160, 948, 18)], [D(22, 985, 25), D(82, 955, 35), D(154, 912, 18)], [D(18, 938, 20), D(72, 911, 27), D(140, 880, 14)]): t('glutei', p, ten=(.07, .17), h=9, n='gluteo', sopra=3)
t('medio', [L(-8, 1108, 20), L(-14, 1035, 41), L(4, 948, 15)], ten=(.06, .2), h=6, sopra=1)
t('tensore', [K(38, 1072, 15), K(46, 980, 35), K(60, 895, 25), K(82, 828, 8)], ten=(.03, .2), h=6, sopra=2)
# ---------------- coscia ----------------
t('quadricipiti', [K(12, 1000, 5), K(8, 920, 29), K(4, 800, 44), K(2, 690, 41), K(1, 606, 19), K(0, 572, 9)], ten=(.18, .15), penna=11, h=9, fam='quadricipite', sopra=1)
t('quadricipiti', [K(30, 965, 9), K(40, 885, 29), K(52, 798, 46), K(50, 710, 50), K(42, 630, 37), K(33, 586, 20), K(20, 562, 7)], ten=(.05, .08), penna=-12, h=9, fam='quadricipite', sopra=1)
t('quadricipiti', [K(-12, 925, 7), K(-24, 850, 22), K(-36, 775, 32), K(-42, 700, 38), K(-43, 640, 41), K(-41, 592, 37), K(-37, 568, 26)], ten=(.05, 0), penna=15, h=11, fam='quadricipite', sopra=1)
t('sartorio', [K(33, 1064, 8), K(24, 1020, 12), K(-4, 955, 17), K(-40, 865, 19), K(-72, 765, 18), K(-92, 655, 16), K(-108, 555, 12), K(-92, 485, 5)], ten=(.04, .12), h=6, sopra=3)
t('adduttori', [F(34, 952, 10), F(58, 928, 20), F(80, 890, 14)], ten=(.08, .08), h=5, fam='adduttore')
t('adduttori', [F(20, 930, 11), F(42, 880, 23), K(-60, 805, 27), K(-68, 720, 15), K(-72, 660, 5)], ten=(.08, .08), h=6, fam='adduttore')
t('adduttori', [F(18, 915, 17), K(-82, 868, 31), K(-94, 790, 30), K(-108, 700, 23), K(-122, 590, 11), K(-104, 495, 4)], ten=(.05, .2), h=6, fam='adduttore')
t('adduttori', [K(-128, 905, 15), K(-130, 800, 25), K(-136, 700, 14)], ten=(.06, .12), h=5, fam='adduttore')
t('femorali', [K(172, 935, 17), K(158, 790, 36), K(143, 680, 34), K(122, 580, 15), K(102, 500, 5)], ten=(.08, .2), penna=10, h=9, fam='femorale')
t('femorali', [K(188, 930, 17), K(196, 780, 31), K(210, 670, 26), K(230, 575, 11), K(248, 495, 4)], ten=(.08, .2), h=8, fam='femorale')
t('femorali', [K(208, 915, 13), K(222, 755, 24), K(234, 650, 24), K(240, 570, 10)], ten=(.08, .14), h=7, fam='femorale')
# ---------------- ginocchio e gamba ----------------
t('', [K(2, 550, 21), K(2, 541, 20)], ten=(0, 0), h=3, n='rotula')
t('polpacci', [K(192, 548, 9), K(206, 462, 36), K(208, 385, 39), K(192, 298, 15)], ten=(.1, .14), penna=10, h=10, fam='gemelli', sopra=2)
t('polpacci', [K(168, 548, 9), K(152, 460, 35), K(150, 392, 36), K(166, 310, 14)], ten=(.1, .14), penna=-10, h=9, fam='gemelli', sopra=2)
t('soleo', [K(108, 420, 11), K(118, 322, 19), K(140, 225, 11)], ten=(.08, .18), h=5)
t('soleo', [K(252, 378, 11), K(244, 288, 21), K(217, 204, 11)], ten=(.08, .18), h=5)
t('tibiali', [K(34, 492, 8), K(34, 402, 18), K(24, 290, 14), K(-6, 165, 5)], ten=(.06, .3), h=6)
t('peronei', [K(60, 478, 6), K(60, 385, 10), K(48, 255, 8), K(22, 150, 4)], ten=(.06, .3), h=4)
t('peronei', [K(88, 484, 8), K(87, 385, 13), K(97, 260, 10), K(118, 138, 5)], ten=(.06, .3), h=5)
# ---------------- braccio ----------------
t('bicipiti', [A(-22, 62, 8), A(-16, 150, 17), A(-14, 225, 18), A(-8, 292, 6)], ten=(.12, .16), h=7, fam='bicipite')
t('bicipiti', [A(24, 62, 7), A(20, 150, 16), A(18, 225, 16), A(4, 288, 6)], ten=(.12, .16), h=7, fam='bicipite')
t('brachiale', [A(70, 165, 7), A(66, 235, 14), A(50, 300, 7)], ten=(.05, .1), h=4)
t('tricipiti', [A(118, 70, 10), A(127, 145, 28), A(143, 212, 22), A(170, 268, 8)], ten=(.06, .2), h=7, fam='tricipite')
t('tricipiti', [A(222, 46, 12), A(209, 148, 32), A(200, 218, 23), A(187, 274, 8)], ten=(.06, .2), h=8, fam='tricipite')
t('tricipiti', [A(252, 176, 8), A(244, 240, 17), A(212, 290, 7)], ten=(.06, .16), h=5, fam='tricipite')
t('avambracci', [A(76, 246, 8), A(58, 318, 21), A(46, 400, 17), A(42, 505, 6)], ten=(.06, .24), h=6)
t('avambracci', [A(-66, 300, 12), A(-52, 368, 25), A(-38, 450, 18), A(-20, 545, 7)], ten=(.06, .24), h=6)
t('avambracci', [A(2, 322, 8), A(0, 385, 15), A(5, 460, 12), A(8, 545, 5)], ten=(.06, .24), h=4)
t('avambracci', [A(112, 292, 9), A(118, 360, 23), A(126, 440, 17), A(132, 535, 7)], ten=(.06, .24), h=6)
t('avambracci', [A(-112, 306, 10), A(-122, 380, 21), A(-128, 460, 15), A(-122, 545, 6)], ten=(.06, .24), h=5)
