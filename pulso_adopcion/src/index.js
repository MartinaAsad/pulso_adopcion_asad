import {modify_type, read_file, verify_null,get_unique_values,clean_columns,delete_duplicates, normalize_text, normalize_number} from './utils.js';
import { add_dataset } from './google_sheets.js';

const folder='../file/'
const file='pulso_adopcion_crudo.csv'

let raw_df = read_file(folder,file)
//console.log(df)

let df = modify_type(raw_df)
//console.log(df)

const null_rows = verify_null(df)
//console.log(null_rows)

df = clean_columns(df)
//console.log(df)

df = delete_duplicates(df,'ID_Respuesta')
//console.log(df)

//const unique_values = get_unique_values(df)
//console.log(unique_values)

df = normalize_text(df)
//console.log(df)

//const unique_values_2 = get_unique_values(df) to check if the normaliza_text method was right
//console.log(unique_values_2)

const {valid_data, invalid_data} = normalize_number(df)

df = valid_data

console.log(invalid_data)
//console.log(valid_data)

//INSERT 3 DATASET TO GOOGLE SHEET FILE
await add_dataset(valid_data, 'clean_data');

await add_dataset(raw_df, 'raw_data');

await add_dataset(invalid_data, 'invalid_data');