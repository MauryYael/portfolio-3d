import type {BubbleContent} from '../types/content'
import type {Zone} from '../types/zone'

export const ZONE_INFO: Record<Zone,BubbleContent[]> = {
    codacut: [
        {id: 'presentation', title:'CodaCut', text:'...'},
        {id: 'services', title:'Mes services',items:['...','...','...']},
         { id: 'technos', title: 'Technologies', tags: ['React', 'TypeScript', 'Tailwind', 'PHP'] },
  ],
    etudes: [
        { id: 'parcours', title: 'Mon parcours', text: '…' },
        { id: 'cours', title: "Ce que j'apprends", items: ['…', '…'] },
        { id: 'langages', title: 'Langages', tags: ['C', 'Python', 'SQL', 'Linux'] },
        { id: 'ce-site', title: 'Ce site', text: '…' },
    ],
    perso: [
        { id: 'passions', title: 'Mes passions', text: '…' },
        ]
}