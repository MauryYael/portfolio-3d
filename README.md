# Portfolio CodaCut

Le portfolio de Yael Maury, sous la forme d'une île en 3D à explorer. Chaque bâtiment est un pôle :

- **Pôle CodaCut** : mon auto-entreprise, mes services et mes projets clients ;
- **Pôle Études** : mes diplômes, mon parcours, mon CV et mes compétences ;
- **Pôle Perso** : la moto, le surf, le montage vidéo et mes dépôts GitHub, chargés en direct.

Projet réalisé pour l'UE React du Bachelor Développement informatique, Cybersécurité et IA (École Mira, Ajaccio).

## Technologies

- React 19 et TypeScript, avec Vite
- Three.js, React Three Fiber et Drei pour la scène 3D
- Tailwind CSS et daisyUI
- Vitest pour les tests

## Lancer le projet

```bash
npm install
npm run dev
```

Le site s'ouvre sur `http://localhost:5173`.

## Autres commandes

| Commande | Rôle |
|---|---|
| `npm test` | lance les tests (le reducer de la navigation) |
| `npm run lint` | vérifie le code avec ESLint |
| `npm run build` | vérifie les types puis construit le site dans `dist/` |
| `npm run preview` | affiche la version construite |

## Organisation du code

```
src/
├── App.tsx            # le state de la visite : pôle ouvert, bulle ouverte, pôles visités
├── api/               # l'appel à l'API GitHub
├── components/
│   ├── 3d/            # la scène 3D : l'île, les bâtiments, la caméra
│   └── ui/            # l'interface : menu, bulles, fiches, projets
├── data/              # les textes des pôles et les projets clients
├── hooks/             # useLocalStorage
├── state/             # le reducer de la navigation et son test
└── types/             # les types TypeScript
```

Les crédits des modèles 3D sont dans `public/models/CREDITS.txt`.
