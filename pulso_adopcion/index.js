import {read_file} from './utils.js';

const folder='file/'
const file='pulso_adopcion_crudo.csv'

const dataframe = read_file(folder,file)
console.log(dataframe)