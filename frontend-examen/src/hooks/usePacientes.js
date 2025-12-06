
/*
Autor: Dilan Salazar
Fecha: 2025-06-12
Descripción: Hook personalizado para gestionar la lógica de pacientes, incluyendo
operaciones CRUD, validaciones y manejo de errores.
*/
import { useState, useEffect } from 'react';
import { pacienteService } from '../services/api';

export const usePacientes = () => {
    // Estados para manejar la lista, carga, edición, errores y el formulario
    const [pacientes, setPacientes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        nombre: '', correo: '', edad: '', historial: ''
    });

    /**
     * Carga la lista completa de pacientes desde la API.
     * Se ejecuta al inicio y cada vez que hay cambios (guardar/eliminar/resetear).
     */
    const loadPacientes = async () => {
        setLoading(true);
        try {
            const response = await pacienteService.getAll();
            setPacientes(response.data);
        } catch (error) {
            console.error("Error al cargar pacientes:", error);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Busca un paciente específico por su ID.
     * Incluye validaciones para campo vacío, números negativos y errores 404.
     */
    const searchById = async (id) => {
        // Limpiamos errores previos de búsqueda antes de empezar
        setErrors(prev => ({ ...prev, search: null }));

        // Campo vacío
        if (!id) {
            setErrors(prev => ({ ...prev, search: "Por favor, ingrese un ID para buscar." }));
            return; 
        }

        // ID Negativo
        if (parseInt(id) < 0) {
            setErrors(prev => ({ ...prev, search: "El ID no puede ser negativo." }));
            return;
        }

        setLoading(true);
        try {
            // Llamada a la API
            const response = await pacienteService.getById(id);
            // Muestra solo el paciente encontrado (en un array)
            setPacientes([response.data]);
        } catch (error) {
            // Manejo de error 404 (No encontrado)
            if (error.response && error.response.status === 404) {
                setErrors(prev => ({ ...prev, search: "Paciente no encontrado con ese ID." }));
                setPacientes([]);
            } else {
                console.error(error);
            }
        } finally {
            setLoading(false);
        }
    };

    // Efecto que carga los pacientes automáticamente al montar el componente
    useEffect(() => {
        loadPacientes();
    }, []);

    /**
     * Maneja los cambios en los inputs del formulario.
     * Actualiza el estado formData y limpia los errores del campo que se está escribiendo.
     */
    const handleChange = (e) => {
        const { name, value } = e.target;

        // Si existe un error en este campo, se borra al escribir
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }

        setFormData(prev => ({
            ...prev,
            // Si es 'edad', convertimos a entero, sino guardamos como texto
            [name]: name === 'edad' ? parseInt(value) || '' : value
        }));
    };

    /**
     * Prepara el formulario para editar un paciente existente.
     * Obtiene los datos actuales del paciente y rellena el formulario.
     */
    const prepareEdit = async (id) => {
        setErrors({}); 
        try {
            const response = await pacienteService.getById(id);
            const data = response.data;
            // Rellenamos el formulario con los datos recibidos
            setFormData({
                nombre: data.nombre,
                correo: data.correo,
                edad: data.edad,
                historial: data.historial
            });
            setEditingId(id); // Marca de que esta en modo edición
        } catch (error) {
            console.error("Error al preparar edición:", error);
        }
    };

    /**
     * Valida los datos y envía la petición para Crear o Actualizar un paciente.
     * Contiene toda la lógica de validación de negocio (longitud, formato email, etc).
     */
    const handleSave = async (e) => {
        e.preventDefault();

        const newErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        // Validaciones de Nombre
        if (!formData.nombre.trim()) {
            newErrors.nombre = "El nombre es obligatorio.";
        } else if (formData.nombre.length < 3) {
            newErrors.nombre = "El nombre debe tener al menos 3 letras.";
        }

        // Validaciones de Correo
        if (!formData.correo.trim()) {
            newErrors.correo = "El correo es obligatorio.";
        } else if (!emailRegex.test(formData.correo)) {
            newErrors.correo = "Formato de correo inválido.";
        }

        // Validaciones de Edad
        if (!formData.edad) {
            newErrors.edad = "La edad es obligatoria.";
        } else if (formData.edad <= 0) {
            newErrors.edad = "La edad debe ser mayor a 0.";
        } else if (formData.edad > 120) {
            newErrors.edad = "Edad no válida.";
        }

        // Validaciones de Historial
        if (!formData.historial.trim()) {
            newErrors.historial = "El historial es obligatorio.";
        } else if (formData.historial.length < 10) {
            newErrors.historial = "El historial debe ser más detallado (min 10 caracteres).";
        }

        // Si hay errores, actualiza el estado y cancela el envío
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        try {
            if (editingId) {
                // Actualizar (PUT)
                await pacienteService.update(editingId, formData);
                alert('Paciente actualizado correctamente');
            } else {
                // Crear (POST)
                await pacienteService.create(formData);
                alert('Paciente registrado correctamente');
            }
            resetForm();    
            loadPacientes(); 
        } catch (error) {
            console.error(error);
            alert("Error al procesar la solicitud en el servidor.");
        }
    };

    /**
     * Elimina un paciente por su ID previa confirmación del usuario.
     */
    const handleDelete = async (id) => {
        if (window.confirm("¿Confirma eliminar este registro?")) {
            try {
                await pacienteService.delete(id);
                alert("Paciente eliminado.");
                loadPacientes();
            } catch (error) {
                console.error(error);
                alert("No se pudo eliminar el registro.");
            }
        }
    };

    /**
     * Resetea el formulario a su estado inicial y sale del modo edición.
     */
    const resetForm = () => {
        setFormData({ nombre: '', correo: '', edad: '', historial: '' });
        setEditingId(null);
        setErrors({});
    };

    // Retorna todo lo necesario para que el componente visual lo use
    return {
        pacientes,
        loading,
        formData,
        editingId,
        errors,
        handleChange,
        handleSave,
        prepareEdit,
        handleDelete,
        resetForm,
        searchById,
        loadPacientes
    };
};