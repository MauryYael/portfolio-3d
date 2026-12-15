"""Prépare le zip à envoyer sur o2switch.

Le zip contient le CONTENU de dist/ (index.html, assets/, models/, .htaccess...), directement à sa racine :
une fois extrait dans le dossier du sous-domaine, index.html se retrouve au bon endroit.

Lancement : `npm run zip` (construit le site, puis lance ce script).
Résultat : deploiement/portfolio-site.zip, à envoyer avec le Gestionnaire de fichiers du cPanel.

Pourquoi pas « Compresser » de Windows ou Compress-Archive : selon la version, ils oublient les fichiers
qui commencent par un point (.htaccess) ou écrivent les chemins avec des « \\ » que le serveur ne comprend pas.
"""

import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'
OUTPUT = ROOT / 'deploiement' / 'portfolio-site.zip'
# Sans ces deux fichiers, le site en ligne ne marcherait pas (ou sans HTTPS ni réglages de cache).
REQUIRED = ['index.html', '.htaccess']


def main() -> None:
    sys.stdout.reconfigure(encoding='utf-8')
    missing = [name for name in REQUIRED if not (DIST / name).is_file()]
    if missing:
        sys.exit(f"Introuvable dans dist/ : {', '.join(missing)}. Lancer d'abord « npm run build ».")

    files = sorted(path for path in DIST.rglob('*') if path.is_file())
    OUTPUT.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(OUTPUT, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in files:
            # Chemins avec des « / », relatifs à dist/ : pas de dossier dist/ dans le zip.
            archive.write(path, path.relative_to(DIST).as_posix())

    size = OUTPUT.stat().st_size / (1024 * 1024)
    print(f'Zip prêt : {OUTPUT} ({len(files)} fichiers, {size:.1f} Mo)')


if __name__ == '__main__':
    main()
