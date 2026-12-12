import {read_file} from './utils.js';
import { clean_columns } from './utils.js';

const folder='file/'
const file='pulso_adopcion_crudo.csv'

let df = read_file(folder,file)
//console.log(df)

df = clean_columns(df)
console.log(df)