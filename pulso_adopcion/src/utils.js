import path from 'node:path';
import XLSX from 'xlsx';
import { readFileSync } from 'node:fs';

export function read_file(folder, file) {

    const complete_path = path.join(folder, file);

    const csv = readFileSync(complete_path, 'utf8');

    //for the rows
    const raw_workbook = XLSX.read(csv, {
        type: 'string',
        FS: ',',
        raw: true
    });

    const raw_worksheet = raw_workbook.Sheets[
        raw_workbook.SheetNames[0]
    ];

    const rows = XLSX.utils.sheet_to_json(raw_worksheet, {
        header: 1
    });


    const corrected_csv = rows.map(row => row[0]).join('\n');

    // for the columns
    const workbook = XLSX.read(corrected_csv, {
        type: 'string',
        FS: ',',
        raw: true
    });

    const worksheet = workbook.Sheets[workbook.SheetNames[0]];

    const dataframe = XLSX.utils.sheet_to_json(worksheet, {
        defval: null
    });

    return dataframe; //is a json file with key (name of column) and value (row)
}

export function normalize_date(value) {

    if (value == null || value.trim() === '') {
        return null;
    }

    let date = value.trim(); //deletw hite spaces

    // Convert DD/MM/YYYY to YYYY-MM-DD
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {

        const [day, month, year] = date.split('/');

        date = `${year}-${month}-${day}`;
    }

    const parsed_date = new Date(date);

    if (isNaN(parsed_date.getTime())) {
        return null;
    }

    const normalized_date = parsed_date.toISOString().split('T')[0];

    // Prevent invalid calendar dates from being automatically adjusted
    return normalized_date === date ? normalized_date : null;
}



export function modify_type(dataset) {
    const new_df = dataset.map((row) => ({
        //column name   //data type
        ID_Respuesta: String(row.ID_Respuesta),
        Fecha: normalize_date(row.Fecha),
        Sede: String(row.Sede),
        Area: String(row.Area),
        Seniority: String(row.Seniority),
        Modalidad: String(row.Modalidad),
        Modulo_Principal: String(row.Modulo_Principal),
        Adopcion: parseFloat(row.Adopcion),
        Capacitacion: parseFloat(row.Capacitacion),
        NPS_Plataforma: parseFloat(row.NPS_Plataforma),
        Horas_Ahorradas: parseFloat(row.Horas_Ahorradas),
        Tickets_Soporte: parseInt(row.Tickets_Soporte, 10),
        Comentario: String(row.Comentario)
    }))

    return new_df

}

export function delete_duplicates(dataset, column) {

    //check before delete data
    if (typeof column !== 'string' || column.trim() === '') {
        throw new Error('Empty values are not allowed as column');
    }

    if (!dataset.some(row => Object.hasOwn(row, column))) {
        throw new Error('The column does not exist in the dataset');
    }

    //delete duplicated data by column in parameter
    return dataset.filter((obj, id, arr) =>
        arr.findIndex(row => row[column] === obj[column]) === id);
}

export function clean_columns(dataset) {
    return dataset.map(row => {

        return Object.fromEntries(
            Object.entries(row).map(([k, v]) => [
                k,
                typeof v === 'string' ? v.trim() : v //delete white spaces only in string columns
            ])
        );
    });
}

export function verify_null(dataset) {

    //to get rows with null, empty, undefined or number with null values
    return dataset.filter(row =>
        Object.values(row).some(value =>

            value === null ||
            value === undefined ||
            value === '' ||
            Number.isNaN(value)

        )
    );
}

export function get_unique_values(dataset){
    const columns = Object.keys(dataset[0]); //save columns

    const uniques = columns.reduce((acc, col) => {
        acc[col] = [...new Set(dataset.map(row => row[col]))]; //iterate through each column and save everything in set structure (does not allow duplicates values)
        return acc;
    }, {});

    return uniques
}

export function normalize_text(dataset){
    return dataset.map(row =>

        Object.fromEntries(
            Object.entries(row).map(([k, v]) => [

                k,

                typeof v === 'string' &&
                !['Comentario', 'ID_Respuesta', 'Fecha'].includes(k) //only clean string columns except 'Comentario', 'ID_Respuesta', 'Fecha'

                    ? (v.charAt(0).toUpperCase() + //first character in Upper
                       v.slice(1).toLowerCase())  // the rest of character in lower
                       .replace(/(^|\s)\S/g, letter => letter.toUpperCase())
                       .replace(/-/g, ' ') //replace - by ''
                       .replace(/\bcrm\b/gi, 'CRM') //exception for the rule: word CRM
                       .replace(/\bcordoba\b/gi, 'Córdoba')
                       .replace(/\brrhh\b/gi, 'RR.HH')
                        .replace(/\bSemi senior\b/gi, 'Semi Senior')
                        .replace(/\bTecnologia\b/gi, 'Tecnología')
                        .replace(/\bFull Remoto\b/gi, 'Remoto')

                    : v
            ])
        )
    );
}

export function normalize_number (dataset){

    //set minimum and maximum value for each numeric column
    const rules = {
        Adopcion: { min: 1, max: 5, integer: true },
        Capacitacion: { min: 1, max: 5, integer: true },
        NPS_Plataforma: { min: 0, max: 10, integer: true },
        Horas_Ahorradas: { min: 0, max: 100, integer: false },
        Tickets_Soporte: { min: 0, max: 100, integer: true }
    };

    const valid_data=[]
    const invalid_data=[]

    dataset.forEach(row => {

        const errors=[];

        Object.entries(rules).forEach(([k, rule]) => {

            const v = row[k];

            //iterate through each number column to check if there is any invalid data
            if (typeof v !== 'number' || !Number.isFinite(v)) {
                errors.push(`${k}: Numero invalido`); //save in invalid_data array

            } else if (v < rule.min || v > rule.max) {
                errors.push(`${k}: Numero fuera de rango (${v})`);

            } else if (rule.integer && !Number.isInteger(v)) {
                errors.push(`${k}: Se requiere un numero entero`);
            }

        });

        if (errors.length === 0) {

            valid_data.push(row); //save valid data in valid_data array

        } else {

            invalid_data.push({
                ...row,
                Motivo_Rechazo: errors.join('; ')
            });

        }

    });

    return { valid_data, invalid_data };
    }
