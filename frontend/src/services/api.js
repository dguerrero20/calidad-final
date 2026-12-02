
const API_URL = "https://calidad-final.onrender.com/api";


// ==========================================
// CONSULTAR TRATAMIENTOS ODONTOLÓGICOS
// ==========================================
export const obtenerServicios = async () => {
  const response = await fetch(`${API_URL}/servicios`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al consultar tratamientos");
  }

  return data.servicios;
};


// Consultar pacientes
export const obtenerPacientes = async () => {
  const response = await fetch(`${API_URL}/pacientes`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al consultar pacientes");
  }

  return data.pacientes;
};

// Registrar pacientes
export const registrarPaciente = async (paciente) => {
  const response = await fetch(`${API_URL}/pacientes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(paciente),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al registrar paciente");
  }

  return data.paciente;
};


// ==========================================
// CONSULTAR INFORMACIÓN DE UN PACIENTE
// ==========================================
export const obtenerPacientePorId = async (id) => {
  const response = await fetch(`${API_URL}/pacientes/${id}`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al consultar paciente");
  }

  return data.paciente;
};

// ==========================================
// ACTUALIZAR INFORMACIÓN DE UN PACIENTE
// ==========================================
export const actualizarPaciente = async (id, paciente) => {
  const response = await fetch(`${API_URL}/pacientes/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(paciente),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al actualizar paciente");
  }

  return data.paciente;
};


// ==========================================
// CONSULTAR ODONTOLOGOS
// ==========================================
export const obtenerOdontologos = async () => {
  const response = await fetch(`${API_URL}/odontologos`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al consultar odontólogos");
  }

  return data.odontologos;
};

// ==========================================
// REGISTRAR ODONTOLOGO
// ==========================================
export const registrarOdontologo = async (odontologo) => {
  const response = await fetch(`${API_URL}/odontologos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(odontologo),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al registrar odontólogo");
  }

  return data.odontologo;
};

// ==========================================
// CONSULTAR CITAS
// ==========================================

export const obtenerCitas = async () => {
  const response = await fetch(`${API_URL}/citas`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al consultar citas");
  }

  
return data.citas.map((cita) => ({
  id: cita.id_cita,
  id_paciente: cita.id_paciente,
  id_odontologo: cita.id_odontologo,
  id_servicio: cita.id_servicio,
  patient: cita.paciente,
  dentist: cita.odontologo,
  date: String(cita.fecha).slice(0, 10),
  time: String(cita.hora).slice(0, 5),
  reason: cita.motivo,
  service: cita.servicio,
  price: cita.precio,
  status: cita.estado,
}));

};


// ==========================================
// REGISTRAR CITA
// ==========================================
export const registrarCita = async (cita) => {
  const response = await fetch(`${API_URL}/citas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cita),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al registrar la cita");
  }

  return data.cita;
};

// ==========================================
// ACTUALIZAR ESTADO DE CITA
// ==========================================
export const actualizarEstadoCita = async (id, estado) => {
  const response = await fetch(`${API_URL}/citas/${id}/estado`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ estado }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al actualizar la cita");
  }

  return data.cita;
};

// ==========================================
// EDITAR CITA
// ==========================================
export const editarCita = async (id, cita) => {
  const response = await fetch(`${API_URL}/citas/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cita),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al editar la cita");
  }

  return data.cita;
};

// ==========================================
// MÓDULO DE VENTAS
// ==========================================

// CONSULTAR VENTAS
export const obtenerVentas = async () => {
  const response = await fetch(`${API_URL}/ventas`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al consultar ventas");
  }

  return data.ventas;
};

// GENERAR VENTAS DE CITAS ATENDIDAS
export const generarVentas = async () => {
  const response = await fetch(`${API_URL}/ventas/generar`, {
    method: "POST",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al generar ventas");
  }

  return data.ventas;
};

// CONFIRMAR PAGO
export const confirmarPago = async (id) => {
  const response = await fetch(`${API_URL}/ventas/${id}/pagar`, {
    method: "PUT",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.mensaje || "Error al confirmar el pago");
  }

  return data.venta;
};