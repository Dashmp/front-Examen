/* Autor: Dilan Salazar
Fecha: 2025-06-12
Descripción: Servicio API para operaciones CRUD de pacientes, se llama a la URL de la API.
Y se exportan los métodos para ser usados en otros componentes.
*/
// Importar la librería axios para realizar peticiones HTTP
import axios from 'axios';

// URL base de la API para acceder al endpoint de pacientes
const API_URL = 'http://localhost:8080/ExamenParcial/api/pacientes';

// Objeto con métodos para realizar operaciones CRUD sobre pacientes
export const pacienteService = {
    // Obtener todos los pacientes
    getAll: () => axios.get(API_URL),
    // Obtener un paciente por su ID
    getById: (id) => axios.get(`${API_URL}/${id}`),
    // Crear un nuevo paciente con los datos proporcionados
    create: (data) => axios.post(API_URL, data, { headers: { 'Content-Type': 'application/json' } }),
    // Actualizar un paciente existente por su ID
    update: (id, data) => axios.put(`${API_URL}/${id}`, data, { headers: { 'Content-Type': 'application/json' } }),
    // Eliminar un paciente por su ID
    delete: (id) => axios.delete(`${API_URL}/${id}`)
};
