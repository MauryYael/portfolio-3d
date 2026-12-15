/** Une image de la visionneuse : son fichier, son texte alternatif et la légende affichée dessous. */
export interface GalleryImage {
  src: string
  alt: string
  caption: string
}

/** La visionneuse ouverte : la liste des images et celle qu'on regarde. */
export interface LightboxState {
  images: GalleryImage[]
  index: number
}
