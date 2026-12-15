// Catalogue et plan partagés avec Soccer terrain.
const themes = {
    general: 'Équilibré',
    technique: 'Technique et 1 contre 1',
    possession: 'Conservation',
    relance: 'Relance de l’arrière',
    finition: 'Attaque et finition',
    pressing: 'Pressing et récupération',
    defense: 'Défense organisée',
    transition: 'Transitions'
};
const phases = [
    'Technique',
    'Tactique',
    'Jeu',
    'Retour au calme'
];
const coolId = 'terrain-marche-bilan';
const quickTimes = {
    15: [
        3,
        3
    ],
    30: [
        6,
        7
    ],
    45: [
        9,
        11
    ],
    60: [
        12,
        14
    ]
};
const reading = {
    transition: 'https://www.fifatrainingcentre.com/fr/practice/grassroots/12-to-15/espace-et-transition.php',
    objectifs: 'https://www.fifatrainingcentre.com/fr/practice/grassroots/12-to-15/plusieurs-exercices-un-meme-objectif.php'
};
const rows = [
    [
        'frein',
        'Freiner pour mieux repartir',
        'technique',
        0,
        'gate',
        'Deux portes à 5 m du départ, à gauche et à droite.',
        'Place le pied d’appui avant de repartir.',
        'Conduis vers le milieu. Au signal du coach, freine puis sors par la porte annoncée.',
        'A conduit, B annonce la porte au passage du milieu. Inversez après quatre essais.',
        'Annoncez la porte avant le départ.',
        'Annoncez plus tard et repartez du pied le moins utilisé.'
    ],
    [
        'semelle',
        'Semelle et changement d’appui',
        'technique',
        0,
        'gate',
        'Un cône devant le départ et deux portes de sortie.',
        'Garde le ballon près de toi pendant le changement d’appui.',
        'Attire le coach vers le cône, ramène le ballon à la semelle, puis sors de l’autre côté.',
        'A ramène le ballon, B ferme une porte en marchant. Changez tous les trois essais.',
        'Garde le cône comme seul obstacle.',
        'Ajoute une feinte d’épaule avant de ramener le ballon.'
    ],
    [
        'bouclier',
        'Protéger puis sortir de la pression',
        'technique',
        1,
        'duel',
        'Une zone de 6 × 5 m et deux portes opposées au départ.',
        'Place ton corps entre ballon et adversaire, sans pousser.',
        'Le coach suit à une longueur de bras. Protège deux secondes, pivote et franchis une porte.',
        'A protège au départ, B gêne sans contact. A marque en sortant par une porte.',
        'B suit sans tenter de prendre le ballon.',
        'B peut intercepter après la première touche.'
    ],
    [
        'feinte',
        'Le point bonus de la feinte',
        'technique',
        2,
        'duel',
        'Un couloir de 8 × 5 m, deux portes au fond.',
        'Fais déplacer le défenseur avant d’accélérer.',
        'Le coach protège les portes. Marque un point en sortant, deux si ta feinte l’a fait bouger.',
        'Un contre un : A attaque les portes, B défend. Même barème ; inversez après trois actions.',
        'Agrandis les portes et donne une touche libre.',
        'Rétrécis le couloir et laisse le défenseur jouer dès le départ.'
    ],
    [
        'passe-ligne',
        'Passe puis change de ligne',
        'possession',
        0,
        'pass',
        'Deux lignes parallèles espacées de 3 m.',
        'Démarque-toi dès que tu as passé.',
        'Passe au coach puis traverse vers l’autre ligne pour recevoir. Refais en sens inverse.',
        'Passez, changez chacun de ligne, puis rejouez quand les deux corps sont orientés vers le jeu.',
        'Attends que le partenaire se place avant de passer.',
        'Change de ligne dès que le ballon quitte le pied.'
    ],
    [
        'cote-libre',
        'Du contrôle à la passe côté libre',
        'possession',
        0,
        'pass',
        'Un plot de chaque côté du receveur.',
        'Oriente le premier contrôle vers l’espace.',
        'Le coach passe et nomme le côté libre. Oriente puis remets au sol.',
        'B annonce le côté avant sa passe ; A reçoit et remet après un contrôle de ce côté. Alternez.',
        'Annonce le côté avant le départ du ballon.',
        'Annonce pendant la passe et remets du pied extérieur.'
    ],
    [
        'recyclage',
        'Garder le ballon sans forcer',
        'possession',
        1,
        'position-support',
        'Deux portes latérales à mi-distance entre les joueurs.',
        'Si la passe en avant est fermée, reviens en appui.',
        'Le coach indique une porte fermée. Avance par l’autre ou rends-lui la balle si l’angle est mauvais.',
        'B passe puis se déplace vers une porte. A remet si la ligne est libre, sinon conduit vers l’autre.',
        'Garde toujours la même porte ouverte.',
        'Déplace-toi plus tard pour obliger A à lire avant son contrôle.'
    ],
    [
        'passes-mobiles',
        'Défi des passes en mouvement',
        'possession',
        2,
        'pass',
        'Un rectangle de 8 × 5 m avec une ligne médiane.',
        'Déplace-toi sans perdre la bonne distance de passe.',
        'Un point après quatre passes propres avec le coach. Change de moitié après tes passes.',
        'Même défi à deux. À trois, le troisième peut couper les passes en marchant ; tournez.',
        'Jouez sans gêne et comptez trois passes.',
        'Visez six passes ; en trio, le défenseur presse sans contact.'
    ],
    [
        'angle-relance',
        'Offrir un angle au gardien',
        'relance',
        0,
        'position-keeper',
        'Un départ dans l’axe et deux repères de réception en diagonale.',
        'Écarte-toi pour être visible et voir le terrain.',
        'Écarte-toi, reçois du coach et rejoue vers l’avant à travers une porte.',
        'B joue comme gardien, A s’écarte puis vise une porte. Inversez après quatre essais.',
        'Indique le repère et attends qu’A soit en place.',
        'Alterne côté et pied de réception sans annonce.'
    ],
    [
        'regard',
        'Scanner avant la première passe',
        'relance',
        0,
        'pass',
        'Deux portes en avant du receveur.',
        'Regarde par-dessus l’épaule avant la réception.',
        'Le coach indique une porte après sa passe : reçois et joue dans la porte opposée.',
        'B passe puis montre un côté. A le repère avant le contrôle et joue du côté opposé.',
        'Annonce la porte avant la passe.',
        'Montre le côté plus tard et varie le pied de passe.'
    ],
    [
        'sortie-opposee',
        'Changer de côté à la relance',
        'relance',
        1,
        'position-shape',
        'Deux sorties latérales et un départ dans l’axe.',
        'Observe la pression et garde une solution de retour.',
        'Le coach donne puis ferme une sortie. Attire-le d’une touche puis joue de l’autre côté.',
        'B relance depuis l’axe puis ferme une porte ; A contrôle et franchit la sortie libre. Alternez.',
        'B indique la sortie à éviter à l’avance.',
        'B peut fermer une porte pendant le premier contrôle.'
    ],
    [
        'sortie-propre',
        'Sortie propre sous pression',
        'relance',
        2,
        'duel',
        'Une zone de départ, deux sorties et une porte-cible derrière.',
        'Ne force pas la première sortie si elle est fermée.',
        'Sors par une porte. Si le coach te prend le ballon, il vise la porte-cible arrière.',
        'A relance, B presse ; A marque en sortant, B en récupérant puis en visant la cible.',
        'Le défenseur part d’un repère plus éloigné.',
        'Réduis la zone de départ sans réduire l’espace de sécurité.'
    ],
    [
        'frappe-placee',
        'Placer une frappe à ras de terre',
        'finition',
        0,
        'position-shot',
        'Une ligne à 5 m, deux cibles basses et une zone libre derrière.',
        'Pose l’appui près du ballon et privilégie la précision.',
        'Le coach roule de côté. Contrôle puis vise une cible sans chercher la puissance.',
        'B sert au sol depuis le côté, A vise une cible. Récupérez le ballon puis inversez.',
        'Commence ballon immobile vers une cible plus large.',
        'Alterne pied droit et pied gauche sur une passe lente.'
    ],
    [
        'retrait',
        'Frapper sur une passe en retrait',
        'finition',
        0,
        'position-shot',
        'Une ligne de fond et deux cibles basses devant une zone libre.',
        'Ralentis tes derniers appuis pour recevoir face à la cible.',
        'Contourne un plot ; frappe la passe en retrait du coach après t’être placé.',
        'B sert en retrait depuis le côté, A arrive de face. Alternez après quatre passes.',
        'Contrôle avant de frapper et rapproche-toi.',
        'Frappe directement si la passe est bonne, sinon contrôle.'
    ],
    [
        'appel',
        'Appel tardif dans la zone de tir',
        'finition',
        1,
        'position-shot',
        'Un repère à contourner sur le côté et deux cibles basses.',
        'Démarre quand le passeur peut jouer.',
        'Sur le regard du coach, contourne le repère, reçois au sol puis vise la cible éloignée.',
        'B contrôle, lève la tête puis sert. A attend le regard avant l’appel.',
        'Déclenche l’appel sur un signal verbal.',
        'Joue sans signal verbal et varie le côté du service.'
    ],
    [
        'cible-ouverte',
        'Duel des cibles ouvertes',
        'finition',
        2,
        'position-shot',
        'Une ligne de frappe, deux portes et une zone libre derrière.',
        'Repère la cible ouverte et vise plutôt que de frapper fort.',
        'Depuis le côté, le coach annonce une porte fermée. Vise l’autre pour marquer.',
        'B annonce la porte fermée depuis le côté ; A tire au sol. Inversez après cinq essais.',
        'Agrandis et rapproche les portes.',
        'Annonce le côté plus tard ou augmente légèrement la distance.'
    ],
    [
        'arc',
        'Course de pressing en arc',
        'pressing',
        0,
        'position-defend',
        'Deux portes de passe et un départ à 4 m du porteur.',
        'Ferme une ligne en arrivant en diagonale puis ralentis.',
        'Pars en arc pour masquer une porte, puis arrête-toi à une longueur de bras.',
        'B avance doucement. A part en arc, ferme une ligne et ralentit sans contact.',
        'Travaille en marchant avec une porte désignée.',
        'B peut changer de direction à sa réception.'
    ],
    [
        'echappe',
        'Reconnaître un ballon qui s’échappe',
        'pressing',
        0,
        'position-defend',
        'Une zone de départ et un repère latéral.',
        'Accélère sur un ballon libre, pas sur un porteur en contrôle.',
        'Le coach alterne touche courte et longue. Démarre sur la longue et récupère sans contact.',
        'B varie sa première touche ; A décide de tenir la distance ou d’intercepter.',
        'Marque clairement l’écart entre les deux touches.',
        'Réduis l’écart entre les touches et masque l’intention.'
    ],
    [
        'declencheur',
        'Presser sur le mauvais contrôle',
        'pressing',
        1,
        'position-defend',
        'Dans un carré de 7 m, une porte latérale et une ligne médiane.',
        'Si tu ne peux pas récupérer, force le porteur sur le côté.',
        'Sur le contrôle long du coach, intercepte ; sinon ferme l’axe.',
        'B choisit une touche courte ou longue, A ajuste. À trois, le troisième sert la passe.',
        'Le porteur ralentit et ne change pas de côté.',
        'Le porteur peut feinter une touche longue puis se recentrer.'
    ],
    [
        'reprise',
        'Récupérer et jouer dans une porte',
        'pressing',
        2,
        'duel',
        'Deux lignes de départ et deux portes de sortie.',
        'Après récupération, oriente la première touche vers la sortie.',
        'Le coach conduit à vitesse modérée. Intercepte puis franchis l’autre porte pour compter un point.',
        'B attaque sa porte, A défend et peut viser la sienne si le ballon est gagné. Inversez à chaque sortie.',
        'A commence plus près, sans contact.',
        'Place les portes en biais et laisse le porteur choisir son angle.'
    ],
    [
        'appuis',
        'Reculer sans croiser les appuis',
        'defense',
        0,
        'position-defend',
        'Un couloir avec trois repères et une ligne à protéger.',
        'Reste de profil et conserve une distance utile.',
        'Recule en appuis courts pendant que le coach avance, en restant devant la ligne.',
        'A recule, B avance sans dépasser la vitesse de marche. Inversez au dernier repère.',
        'Fais le parcours sans ballon.',
        'Laisse le porteur décider d’un changement de côté.'
    ],
    [
        'sortie-passe',
        'Sortir au moment de la passe',
        'defense',
        0,
        'position-defend',
        'Une porte de passes et deux points de service.',
        'Avance pendant que le ballon roule, pas avant.',
        'Le coach joue vers la porte. Coupe si la trajectoire est à portée ; sinon replace-toi.',
        'B roule vers la porte depuis deux angles. A coupe quand c’est possible puis contrôle.',
        'Fais rouler lentement depuis le même point.',
        'Alterne les angles et vitesses, sans frapper fort.'
    ],
    [
        'couverture',
        'Coulisser pour protéger l’axe',
        'defense',
        1,
        'position-shape',
        'Trois couloirs en plots, une cible au fond de l’axe.',
        'Ferme l’axe avant de te rapprocher du porteur.',
        'Déplace-toi pour rester entre le ballon du coach et la cible centrale.',
        'B déplace le ballon, A coulisse. En trio, le troisième couvre légèrement en retrait.',
        'Déplacez le ballon en marchant.',
        'Autorisez une accélération si un couloir s’ouvre.'
    ],
    [
        'jeu-axe',
        'Protéger le milieu, concéder le côté',
        'defense',
        2,
        'duel',
        'Terrain de 9 × 6 m, une porte axiale et une latérale.',
        'Accepte le côté sans rendre l’axe accessible.',
        'Le coach gagne deux points dans l’axe, un sur le côté. Protège en priorité la porte centrale.',
        'Un contre un avec le même barème, rôles inversés à chaque passage.',
        'Réduis la porte axiale et ralentis le porteur.',
        'Agrandis la porte axiale et autorise le changement de côté.'
    ],
    [
        'premier-regard',
        'Premier regard après la récupération',
        'transition',
        0,
        'gate',
        'Deux portes colorées près du receveur.',
        'Repère la sortie avant de prendre le contrôle.',
        'Le coach roule le ballon puis indique une porte. Oriente ton contrôle et franchis-la.',
        'B roule le ballon puis indique la porte après le départ. Inversez après quatre ballons.',
        'Annonce le côté avant le service.',
        'Au lieu d’annoncer, ferme une porte en marchant.'
    ],
    [
        'repli',
        'Se replacer dès la perte',
        'transition',
        0,
        'gate',
        'Une ligne médiane et deux portes derrière le départ.',
        'Tourne les hanches avant de démarrer.',
        'Conduis jusqu’à la ligne ; donne au coach puis reviens fermer la porte qu’il vise.',
        'A donne à B sur la ligne puis protège une porte. B conduit lentement vers l’autre. Inversez.',
        'Donne deux secondes au défenseur pour se replacer.',
        'B repart à la réception ; A lit sa première touche.'
    ],
    [
        'securiser',
        'Sortir vite ou sécuriser',
        'transition',
        1,
        'position-shape',
        'Une porte vers l’avant et un repère de retour.',
        'Si la sortie se ferme, conserve au lieu de forcer.',
        'Sur le ballon libre, avance si la porte est ouverte ou remets si le coach la ferme.',
        'B libère le ballon puis gêne la porte ou reste en appui. A lit le déplacement et décide.',
        'Annonce la condition avant le départ.',
        'Laisse B changer de trajectoire après la première touche.'
    ],
    [
        'deux-buts',
        'Deux buts, changement de rôle immédiat',
        'transition',
        2,
        'duel',
        'Une porte par ligne de fond, dans une zone de 8 × 6 m.',
        'À la perte, réponds tout de suite ; à la reprise, regarde la nouvelle cible.',
        'Duel sans contact avec le coach : à chaque récupération, attaque l’autre porte sans remise en place.',
        'Un contre un vers deux portes opposées ; à la récupération, échangez immédiatement les rôles.',
        'Fais une courte pause à chaque changement pour nommer la cible.',
        'Enchaîne les changements sans pause, par manches courtes.'
    ]
];
function catalogueSeed() {
    const roles = {
        technique: [
            'mid',
            'att'
        ],
        possession: [
            'mid',
            'def'
        ],
        relance: [
            'gk',
            'def',
            'mid'
        ],
        finition: [
            'att',
            'mid'
        ],
        pressing: [
            'att',
            'mid',
            'def'
        ],
        defense: [
            'def',
            'mid'
        ],
        transition: [
            'mid',
            'def',
            'att'
        ]
    };
    return [
        ...rows.map(([id, name, theme, phase, diagram, setup, cue, coach1, duo, easy, hard])=>({
                id: 'terrain-' + id,
                name,
                category: 'Technique',
                diagram,
                minAge: 8,
                modes: [
                    'coach1',
                    'duo',
                    'coach2'
                ],
                gear: '1 ballon et des plots. Prévois une zone dégagée autour de la station.',
                setup,
                cue,
                early: easy,
                junior: phase === 2 ? 'Joue des manches courtes puis alterne les rôles.' : 'Alterne les côtés après trois essais propres.',
                teen: phase === 0 ? 'Cherche cinq répétitions propres de chaque côté avant d’accélérer.' : 'Après une manche, demande à chacun ce qu’il a vu avant de décider.',
                senior: hard,
                solo: 'Répète le déplacement sans opposition ; choisis un autre format pour l’exercice complet.',
                duo,
                coach1,
                coach2: 'Faites l’exercice à deux : ' + duo + ' Le coach observe et donne un seul point à corriger.',
                positions: [
                    ...roles[theme]
                ]
            })),
        {
            id: coolId,
            name: 'Marche, récupération et bilan',
            category: 'Agilité',
            diagram: 'terrain-cool',
            minAge: 8,
            modes: [
                'solo',
                'duo',
                'coach1',
                'coach2'
            ],
            gear: 'Eau accessible et espace dégagé',
            setup: 'Quittez l’aire de jeu et gardez un espace libre pour marcher.',
            cue: 'Fais redescendre le rythme avant le bilan.',
            early: 'Nomme le geste que tu as aimé faire.',
            junior: 'Explique à un partenaire ce que tu referais pareil.',
            teen: 'Nomme un choix qui a aidé à garder ou à récupérer le ballon.',
            senior: 'Choisis une décision à reproduire et une chose à tester la prochaine fois.',
            solo: 'Marche tranquillement, bois de l’eau et repense à une action réussie.',
            duo: 'Marchez, hydratez-vous et échangez un exemple chacun.',
            coach1: 'Marchez et hydratez-vous. Le joueur cite une réussite avant le retour du coach.',
            coach2: 'Marchez et hydratez-vous. Chaque joueur cite une réussite.'
        }
    ];
}
function drillNotes(id) {
    const row = rows.find((d)=>'terrain-' + d[0] === id);
    if (!row) return null;
    const theme = row[2];
    return {
        theme,
        phase: row[3],
        easy: row[9],
        hard: row[10],
        reading: theme === 'transition' ? reading.transition : theme === 'possession' ? reading.objectifs : undefined
    };
}
function quickPhaseMinutes(id, minutes, warmMin, drillMin, count) {
    return id === coolId && count === 4 && minutes > warmMin + 3 * drillMin ? minutes - warmMin - 3 * drillMin : drillMin;
}
function buildQuickPlan(drills, age, players, minutes, theme = 'general', alternate = false, week = 0) {
    const [warmMin, drillMin] = quickTimes[minutes];
    const format = players === 1 ? 'coach1' : players === 2 ? 'coach2' : 'duo';
    const pool = drills.filter((d)=>age >= d.minAge && d.modes.includes(format));
    const targets = theme === 'general' ? [
        'technique',
        'possession',
        'transition'
    ] : [
        theme,
        theme,
        theme
    ];
    const bySlot = targets.map((target, phase)=>pool.filter((d)=>{
            const n = drillNotes(d.id);
            return n?.theme === target && n.phase === phase;
        }));
    const pick = bySlot.map((items, phase)=>items[phase === 0 && items.length > 1 && (week > 0 ? (week + Number(alternate)) % 2 === 0 : (age >= 12) !== alternate) ? 1 : 0]);
    const cool = pool.find((d)=>d.id === coolId);
    if (!cool || pick.some((d)=>!d)) return null;
    return {
        age,
        players,
        minutes,
        format,
        warmMin,
        drillMin,
        drills: [
            ...pick,
            cool
        ],
        theme
    };
}
