import data from '../../content/days.json'
import type {DaysFile} from './content'

/** Contenu des 24 cases. Importé seulement sous `server/` : rien dans `app/` ne doit le lire. */
export const daysFile = data as unknown as DaysFile
