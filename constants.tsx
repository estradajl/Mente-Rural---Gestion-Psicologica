
import React from 'react';

export const COLORS = {
  primary: '#0f172a', // Slate 900
  secondary: '#3b82f6', // Blue 500
  accent: '#10b981', // Emerald 500
  danger: '#ef4444', // Red 500
  warning: '#f59e0b', // Amber 500
};

export const MOCK_COMUNIDADES = [
  { id: 'c1', nombre: 'Valle Hermoso', sector: 'Norte' },
  { id: 'c2', nombre: 'La Esperanza', sector: 'Sur' },
  { id: 'c3', nombre: 'San Isidro', sector: 'Este' },
  { id: 'c4', nombre: 'Pueblo Viejo', sector: 'Oeste' },
];

export const MOCK_ESTUDIANTES = [
  { id: 'e1', nombre: 'Juan', apellido: 'Pérez', edad: 14, sexo: 'Masculino', comunidadId: 'c1', estado: 'Activo', identificacion: '12345', createdAt: '2023-10-01' },
  { id: 'e2', nombre: 'María', apellido: 'López', edad: 15, sexo: 'Femenino', comunidadId: 'c2', estado: 'Activo', identificacion: '67890', createdAt: '2023-10-02' },
];
