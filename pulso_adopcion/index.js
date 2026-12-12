import {modify_type, read_file, verify_null} from './utils.js';
import { clean_columns } from './utils.js';
import { delete_duplicates } from './utils.js';

const folder='file/'
const file='pulso_adopcion_crudo.csv'

let df = read_file(folder,file)
//console.log(df)

df = modify_type(df)
//console.log(df)

const null_rows = verify_null(df)
//console.log(null_rows)

df = clean_columns(df)
//console.log(df)

df = delete_duplicates(df,'ID_Respuesta')
console.log(df)
