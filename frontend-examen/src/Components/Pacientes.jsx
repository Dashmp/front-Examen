/*
Autor: Dilan Salazar
Fecha: 2025-06-12
Descripción: Componente principal para la gestión de pacientes. Incluye funcionalidades para crear, editar,
eliminar y buscar pacientes, así como un sistema de temas claro/oscuro.
*/
import React, { useState, useEffect } from 'react'; 
import { usePacientes } from '../hooks/usePacientes';
import './Pacientes.css';

function Pacientes() {
    const [inputId, setInputId] = useState('');
    const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

    const { 
        pacientes, loading, formData, editingId, errors, 
        handleChange, handleSave, prepareEdit, handleDelete, resetForm,
        searchById, loadPacientes 
    } = usePacientes();

    // Efecto para aplicar la clase de tema al documento HTML cuando cambia el estado darkMode
    useEffect(() => {
        if (darkMode) {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    /**
     * Alterna el estado del tema entre claro y oscuro.
     */
    const toggleTheme = () => setDarkMode(!darkMode);

    /**
     * Ejecuta la búsqueda de un paciente específico utilizando el ID almacenado en el estado local.
     */
    const handleSearch = () => searchById(inputId);

    /**
     * Limpia el campo de búsqueda y recarga la lista completa de pacientes.
     */
    const handleResetSearch = () => { setInputId(''); loadPacientes(); };

    return (
        <div className="container">
            <button onClick={toggleTheme} className="btn-theme">
                {darkMode ? '☀️ Modo Claro' : '🌙 Modo Oscuro'}
            </button>

            <div className="header">
                <h2>Panel de Pacientes</h2>
                <p>Gestión de Pacientes</p>
            </div>

            <div className="dashboard-grid">
                
                {/* --- FORMULARIO DE REGISTRO --- */}
                <div className="card">
                    <h3>{editingId ? '✏️ Editar Paciente' : '➕ Nuevo Paciente'}</h3>
                    {/* Quitamos 'noValidate' para usar validación JS */}
                    <form onSubmit={handleSave} noValidate> 
                        
                        {/* CAMPO: NOMBRE */}
                        <div className="form-group">
                            <input 
                                className={`form-input ${errors.nombre ? 'input-error' : ''}`}
                                type="text" 
                                name="nombre" 
                                value={formData.nombre} 
                                onChange={handleChange} 
                                placeholder="Nombre Completo" 
                            />
                            {errors.nombre && <small className="error-msg">{errors.nombre}</small>}
                        </div>

                        {/* CAMPO: CORREO */}
                        <div className="form-group">
                            <input 
                                className={`form-input ${errors.correo ? 'input-error' : ''}`}
                                type="email" 
                                name="correo" 
                                value={formData.correo} 
                                onChange={handleChange} 
                                placeholder="Correo Electrónico" 
                            />
                            {errors.correo && <small className="error-msg">{errors.correo}</small>}
                        </div>
                        
                        {/* CAMPO: EDAD */}
                        <div className="form-group">
                            <input 
                                className={`form-input ${errors.edad ? 'input-error' : ''}`} 
                                type="number" 
                                name="edad" 
                                value={formData.edad} 
                                onChange={handleChange} 
                                placeholder="Edad" 
                            />
                            {errors.edad && <small className="error-msg">{errors.edad}</small>}
                        </div>

                        {/* CAMPO: HISTORIAL */}
                        <div className="form-group">
                            <textarea 
                                className={`form-input ${errors.historial ? 'input-error' : ''}`}
                                name="historial" 
                                value={formData.historial} 
                                onChange={handleChange} 
                                placeholder="Historial Médico" 
                                rows="3" 
                            />
                            {errors.historial && <small className="error-msg">{errors.historial}</small>}
                        </div>

                        <button type="submit" className="btn btn-submit">
                            {editingId ? 'Actualizar Datos' : 'Registrar Paciente'}
                        </button>
                        
                        {editingId && (
                            <button type="button" onClick={resetForm} className="btn btn-cancel">
                                Cancelar Edición
                            </button>
                        )}
                    </form>
                </div>

                {/* --- SECCIÓN DE LISTADO Y BÚSQUEDA--- */}
                <div className="card">
                    <h3>📋 Listado de Pacientes</h3>

                    <div className="search-container">
                        <div style={{flex: 1}}>
                            <input 
                                type="number" 
                                className={`search-input ${errors.search ? 'input-error' : ''}`} 
                                placeholder="Buscar ID..." 
                                value={inputId}
                                onChange={(e) => setInputId(e.target.value)}
                            />
                            {errors.search && <small className="error-msg">{errors.search}</small>}
                        </div>
                        <div className="search-actions">
                            {/*BOTONES DE EDICION Y REFRESCO DE LA TABLA */}
                            <button onClick={handleSearch} className="btn-search">🔍 Buscar</button>
                            <button onClick={handleResetSearch} className="btn-reset"> Ver Todos</button>
                        </div>
                    </div>
                        {/* TABLA DE PACIENTES */}
                    {loading ? <p>Cargando datos...</p> : (
                        <div className="table-container">
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Paciente</th>
                                        <th>Contacto</th>
                                        <th>Edad</th>
                                        <th>Historial</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Si hay pacientes, los mostramos; si no, mensaje de error */}
                                    {pacientes.length > 0 ? (
                                        pacientes.map((p) => (
                                            <tr key={p.id}>
                                                <td><b>#{p.id}</b></td>
                                                <td><span className="status-badge"></span>{p.nombre}</td>
                                                <td>{p.correo}</td>
                                                <td>{p.edad} años</td>
                                                <td>{p.historial}</td>
                                                <td>
                                                    <div style={{display: 'flex', gap: '5px'}}>
                                                        <button className="btn-edit" onClick={() => prepareEdit(p.id)}> Editar</button>
                                                        <button className="btn-edit" style={{backgroundColor: 'var(--danger)'}} onClick={() => handleDelete(p.id)}>Eliminar</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="6" style={{textAlign: 'center'}}>No se encontraron registros.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Pacientes;