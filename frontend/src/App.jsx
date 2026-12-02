import { useState, useEffect } from "react";

import {
  obtenerPacientes,
  registrarPaciente,
  obtenerOdontologos,
  obtenerPacientePorId,
  actualizarPaciente,
  registrarOdontologo,
  obtenerCitas,
  registrarCita,
  actualizarEstadoCita,
  editarCita,
  obtenerVentas,
  generarVentas,
  confirmarPago,
  obtenerServicios,
} from "./services/api";

import "./App.css";

const navigation = [
  { id: "dashboard", label: "Panel principal", icon: "▦" },
  { id: "appointments", label: "Citas", icon: "▣" },
  { id: "patients", label: "Pacientes", icon: "♙" },
  { id: "dentists", label: "Odontólogos", icon: "✚" },
  { id: "reports", label: "Reportes", icon: "▥" },
  { id: "sales", label: "Ventas", icon: "💳" },
];

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [appointments, setAppointments] = useState([]);
  const [searchAppointment, setSearchAppointment] = useState("");
  const [filterStatus, setFilterStatus] = useState("Todas");
  const [appointmentTab, setAppointmentTab] = useState("active");
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [appointmentError, setAppointmentError] = useState("");
  const [savingAppointment, setSavingAppointment] = useState(false);

  const [showEditForm, setShowEditForm] = useState(false);
  const [mostrarDetalles, setMostrarDetalles] = useState(false);
  const [citaSeleccionada, setCitaSeleccionada] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");


  // ==========================================
// ESTADOS DEL MÓDULO DE VENTAS
// ==========================================
const [ventas, setVentas] = useState([]);
const [loadingVentas, setLoadingVentas] = useState(false);
const [ventaSeleccionada, setVentaSeleccionada] = useState(null);
const [mostrarConfirmacionPago, setMostrarConfirmacionPago] = useState(false);
const [mostrarVoucher, setMostrarVoucher] = useState(false);
const [procesandoPago, setProcesandoPago] = useState(false);
const [errorVentas, setErrorVentas] = useState("");

  const [editForm, setEditForm] = useState({
    id: "",
    patient: "",
    dentist: "",
    date: "",
    time: "",
    id_servicio: "",
  });

  const [patients, setPatients] = useState([]);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [patientError, setPatientError] = useState("");

  const [dentists, setDentists] = useState([]);
  const [loadingDentists, setLoadingDentists] = useState(true);
  const [dentistError, setDentistError] = useState("");

  // Tratamientos odontológicos
  const [servicios, setServicios] = useState([]);
  const [loadingServicios, setLoadingServicios] = useState(true);

  const [showDentistForm, setShowDentistForm] = useState(false);
  const [savingDentist, setSavingDentist] = useState(false);
  const [dentistFormError, setDentistFormError] = useState("");

  const [dentistForm, setDentistForm] = useState({
    nombres: "",
    apellidos: "",
    especialidad: "",
    dni: "",
    telefono: "",
    correo: "",
  });

  const [showForm, setShowForm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [message, setMessage] = useState("");

  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showPatientDetails, setShowPatientDetails] = useState(false);
  const [showEditPatient, setShowEditPatient] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [savingPatientEdit, setSavingPatientEdit] = useState(false);

  const [savingPatient, setSavingPatient] = useState(false);
  const [patientFormError, setPatientFormError] = useState("");

  const [patientForm, setPatientForm] = useState({
    nombres: "",
    apellidos: "",
    dni: "",
    telefono: "",
    correo: "",
    fecha_nacimiento: "",
    alergias_medicamentos: "",
    antecedentes_medicos: "",
    observaciones: "",
  });

  // Formulario de nueva cita
  const [form, setForm] = useState({
    patient: "",
    dentist: "",
    date: "",
    time: "",
    id_servicio: "",
  });

  // Cargar pacientes
  useEffect(() => {
    const cargarPacientes = async () => {
      try {
        setLoadingPatients(true);
        const data = await obtenerPacientes();
        setPatients(data);
        setPatientError("");
      } catch (error) {
        setPatientError(error.message);
      } finally {
        setLoadingPatients(false);
      }
    };

    cargarPacientes();
  }, []);

  // Cargar odontólogos
  useEffect(() => {
    const cargarOdontologos = async () => {
      try {
        setLoadingDentists(true);
        const data = await obtenerOdontologos();
        setDentists(data);
        setDentistError("");
      } catch (error) {
        setDentistError(error.message);
      } finally {
        setLoadingDentists(false);
      }
    };

    cargarOdontologos();
  }, []);

  // Cargar tratamientos
  useEffect(() => {
    const cargarServicios = async () => {
      try {
        setLoadingServicios(true);
        const data = await obtenerServicios();
        setServicios(data);
      } catch (error) {
        setAppointmentError(error.message);
      } finally {
        setLoadingServicios(false);
      }
    };

    cargarServicios();
  }, []);

  // Cargar citas
  useEffect(() => {
    const cargarCitas = async () => {
      try {
        setLoadingAppointments(true);
        const data = await obtenerCitas();
        setAppointments(data);
        setAppointmentError("");
      } catch (error) {
        setAppointmentError(error.message);
      } finally {
        setLoadingAppointments(false);
      }
    };

    cargarCitas();
  }, []);

// ==========================================
// CARGAR VENTAS
// ==========================================
useEffect(() => {
  if (activePage !== "sales") return;

  const cargarVentas = async () => {
    try {
      setLoadingVentas(true);
      setErrorVentas("");

      await generarVentas();

      const data = await obtenerVentas();
      setVentas(data);

    } catch (error) {
      setErrorVentas(error.message);
    } finally {
      setLoadingVentas(false);
    }
  };

  cargarVentas();
}, [activePage]);


  const today = new Date().toISOString().split("T")[0];

  const pending = appointments.filter(
    (item) => item.status === "Pendiente"
  ).length;

  const confirmed = appointments.filter(
    (item) => item.status === "Confirmada"
  ).length;

  // Cambios del formulario de nueva cita
  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });

    if (name === "date" && value === today && form.time) {
      const horaActual = new Date().toTimeString().slice(0, 5);

      if (form.time <= horaActual) {
        setForm((prev) => ({
          ...prev,
          date: value,
          time: "",
        }));
      }
    }

    if (name === "time" && form.date === today) {
      const horaActual = new Date().toTimeString().slice(0, 5);

      if (value <= horaActual) {
        alert("Selecciona una hora posterior a la hora actual.");

        setForm((prev) => ({
          ...prev,
          time: "",
        }));
      }
    }
  };

  // Registrar cita
  const handleAppointment = async (e) => {
    e.preventDefault();

    setSavingAppointment(true);
    setAppointmentError("");

    try {
      await registrarCita({
        id_paciente: Number(form.patient),
        id_odontologo: Number(form.dentist),
        fecha: form.date,
        hora: form.time,
        id_servicio: Number(form.id_servicio),
      });

      const citasActualizadas = await obtenerCitas();
      setAppointments(citasActualizadas);

      setForm({
        patient: "",
        dentist: "",
        date: "",
        time: "",
        id_servicio: "",
      });

      setShowForm(false);
      setMessage("¡La cita se registró correctamente!");
      setActivePage("appointments");
    } catch (error) {
      setAppointmentError(error.message);
    } finally {
      setSavingAppointment(false);
    }
  };

  // Abrir formulario de edición de cita
  const abrirEdicionCita = (cita) => {
    if (cita.status === "Cancelada") {
      setMessage("No se pueden editar citas canceladas.");
      return;
    }

    setEditForm({
      id: cita.id,
      patient: String(cita.id_paciente),
      dentist: String(cita.id_odontologo),
      date: cita.date,
      time: cita.time,
      id_servicio: cita.id_servicio
        ? String(cita.id_servicio)
        : "",
    });

    setEditError("");
    setShowEditForm(true);
  };

  const verDetallesCita = (item) => {
    setCitaSeleccionada(item);
    setMostrarDetalles(true);
  };

  // ==========================================
// CONFIRMAR PAGO DE UNA VENTA
// ==========================================
const handleConfirmarPago = async () => {
  if (!ventaSeleccionada) return;

  try {
    setProcesandoPago(true);

    const ventaActualizada = await confirmarPago(
      ventaSeleccionada.id_venta
    );

    const data = await obtenerVentas();
    setVentas(data);

    setVentaSeleccionada({
      ...ventaSeleccionada,
      ...ventaActualizada,
    });

    setMostrarConfirmacionPago(false);
    setMostrarVoucher(true);

    setMessage("Pago confirmado correctamente.");

  } catch (error) {
    setErrorVentas(error.message);
  } finally {
    setProcesandoPago(false);
  }
};

  // Cambiar datos del formulario de edición
  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Guardar edición de cita
  const handleEditAppointment = async (e) => {
    e.preventDefault();

    setSavingEdit(true);
    setEditError("");

    try {
      await editarCita(editForm.id, {
        id_paciente: Number(editForm.patient),
        id_odontologo: Number(editForm.dentist),
        fecha: editForm.date,
        hora: editForm.time,
        id_servicio: Number(editForm.id_servicio),
      });

      const citasActualizadas = await obtenerCitas();

      setAppointments(citasActualizadas);
      setShowEditForm(false);
      setMessage("Cita actualizada correctamente.");
    } catch (error) {
      setEditError(error.message);
    } finally {
      setSavingEdit(false);
    }
  };

  // Cambiar estado de una cita
  const changeStatus = async (id, status) => {
    try {
      await actualizarEstadoCita(id, status);

      const citasActualizadas = await obtenerCitas();
      setAppointments(citasActualizadas);

      setMessage("Estado de la cita actualizado correctamente.");
    } catch (error) {
      setAppointmentError(error.message);
    }
  };

    // Mostrar listado de citas
  const renderAppointments = (limit, view = "all") => {
    const filteredAppointments = appointments.filter((item) => {
      const matchesSearch = item.patient
        .toLowerCase()
        .includes(searchAppointment.toLowerCase());

      const matchesStatus =
        filterStatus === "Todas" || item.status === filterStatus;

      const matchesView =
        view === "active"
          ? ["Pendiente", "Confirmada"].includes(item.status)
          : view === "history"
          ? ["Atendida", "Cancelada"].includes(item.status)
          : true;

      return matchesSearch && matchesStatus && matchesView;
    });

    const data = limit
      ? filteredAppointments.slice(0, limit)
      : filteredAppointments;

    if (loadingAppointments) {
      return <p className="empty">Cargando citas...</p>;
    }

    if (appointmentError) {
      return <p className="empty">{appointmentError}</p>;
    }

    if (!data.length) {
      return <p className="empty">No hay citas registradas.</p>;
    }

    return (
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Paciente</th>
              <th>Odontólogo</th>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Tratamiento</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {data.map((item) => (
              <tr key={item.id}>
                <td className="patient-name">{item.patient}</td>
                <td>{item.dentist}</td>
                <td>{item.date}</td>
                <td>{item.time}</td>
                <td>{item.service || item.reason || "-"}</td>

                <td>
                  <select
                    className={`status status-${item.status.toLowerCase()}`}
                    value={item.status}
                    disabled={view === "history"}
                    onChange={(e) =>
                      changeStatus(item.id, e.target.value)
                    }
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="Confirmada">Confirmada</option>
                    <option value="Atendida">Atendida</option>
                    <option value="Cancelada">Cancelada</option>
                  </select>
                </td>

                <td>
                  {view === "active" ? (
                    <>
                      <button
                        type="button"
                        className="secondary-button"
                        disabled={item.status === "Cancelada"}
                        onClick={() => abrirEdicionCita(item)}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        className="secondary-button"
                        disabled={item.status === "Cancelada"}
                        onClick={() => {
                          const confirmar = window.confirm(
                            `¿Estás seguro de cancelar la cita de ${item.patient}?`
                          );

                          if (confirmar) {
                            changeStatus(item.id, "Cancelada");
                          }
                        }}
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => verDetallesCita(item)}
                    >
                      Ver detalles
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Panel principal
  const renderDashboard = () => (
    <>
      <div className="welcome">
        <div>
          <p className="eyebrow">RESUMEN GENERAL</p>
          <h2>¡Bienvenido al panel principal!</h2>
          <p>Administra las actividades del centro odontológico.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          + Nueva cita
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">♙</div>
          <div>
            <p>Total de pacientes</p>
            <h3>{patients.length}</h3>
            <span>Pacientes registrados</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon cyan">▣</div>
          <div>
            <p>Total de citas</p>
            <h3>{appointments.length}</h3>
            <span>Reservas registradas</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">◷</div>
          <div>
            <p>Citas pendientes</p>
            <h3>{pending}</h3>
            <span>Por confirmar</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">✓</div>
          <div>
            <p>Citas confirmadas</p>
            <h3>{confirmed}</h3>
            <span>Atenciones confirmadas</span>
          </div>
        </div>
      </div>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h3>Últimas citas registradas</h3>
            <p>Resumen de las reservas del centro odontológico.</p>
          </div>

          <button
            className="text-button"
            onClick={() => setActivePage("appointments")}
          >
            Ver todas →
          </button>
        </div>

        {renderAppointments(5)}
      </section>
    </>
  );

  // Cambiar datos del formulario de pacientes
  const handlePatientChange = (e) => {
    const { name, value } = e.target;

    setPatientForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Ver información del paciente
  const verInformacionPaciente = async (id) => {
    try {
      const paciente = await obtenerPacientePorId(id);

      setSelectedPatient(paciente);
      setShowPatientDetails(true);
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Abrir formulario de edición del paciente
  const abrirEdicionPaciente = async (id) => {
    try {
      const paciente = await obtenerPacientePorId(id);

      setPatientForm({
        nombres: paciente.nombres || "",
        apellidos: paciente.apellidos || "",
        dni: paciente.dni || "",
        telefono: paciente.telefono || "",
        correo: paciente.correo || "",
        fecha_nacimiento: paciente.fecha_nacimiento
          ? String(paciente.fecha_nacimiento).slice(0, 10)
          : "",
        alergias_medicamentos: paciente.alergias_medicamentos || "",
        antecedentes_medicos: paciente.antecedentes_medicos || "",
        observaciones: paciente.observaciones || "",
      });

      setSelectedPatient(paciente);
      setPatientFormError("");
      setShowEditPatient(true);
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Guardar edición del paciente
  const handleEditPatient = async (e) => {
    e.preventDefault();

    setSavingPatientEdit(true);
    setPatientFormError("");

    try {
      await actualizarPaciente(
        selectedPatient.id_paciente,
        patientForm
      );

      const pacientesActualizados = await obtenerPacientes();

      setPatients(pacientesActualizados);
      setShowEditPatient(false);
      setSelectedPatient(null);

      setMessage(
        "Información del paciente actualizada correctamente."
      );
    } catch (error) {
      setPatientFormError(error.message);
    } finally {
      setSavingPatientEdit(false);
    }
  };

  // Registrar paciente
  const handleRegisterPatient = async (e) => {
    e.preventDefault();

    setSavingPatient(true);
    setPatientFormError("");

    try {
      const nuevoPaciente = await registrarPaciente(patientForm);

      setPatients((prev) => [nuevoPaciente, ...prev]);

      setShowPatientForm(false);

      setPatientForm({
        nombres: "",
        apellidos: "",
        dni: "",
        telefono: "",
        correo: "",
        fecha_nacimiento: "",
        alergias_medicamentos: "",
        antecedentes_medicos: "",
        observaciones: "",
      });

      setMessage("Paciente registrado correctamente.");
    } catch (error) {
      setPatientFormError(error.message);
    } finally {
      setSavingPatient(false);
    }
  };

  // Mostrar pacientes
  const renderPatients = () => (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <h3>Gestión de pacientes</h3>
          <p>Pacientes registrados en PostgreSQL.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setPatientFormError("");
            setShowPatientForm(true);
          }}
        >
          + Nuevo paciente
        </button>
      </div>

      {loadingPatients ? (
        <p className="empty">Cargando pacientes...</p>
      ) : patientError ? (
        <p className="empty">{patientError}</p>
      ) : patients.length === 0 ? (
        <p className="empty">No hay pacientes registrados.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Nombre completo</th>
                <th>DNI</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id_paciente}>
                  <td className="patient-name">
                    {patient.nombres} {patient.apellidos}
                  </td>

                  <td>{patient.dni}</td>
                  <td>{patient.telefono || "-"}</td>
                  <td>{patient.correo || "-"}</td>

                  <td>
                    <div className="patient-actions">
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() =>
                          verInformacionPaciente(patient.id_paciente)
                        }
                      >
                        Ver información
                      </button>

                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() =>
                          abrirEdicionPaciente(patient.id_paciente)
                        }
                      >
                        Editar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );


    // Cambiar datos del formulario de odontólogos
  const handleDentistChange = (e) => {
    const { name, value } = e.target;

    setDentistForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Registrar odontólogo
  const handleRegisterDentist = async (e) => {
    e.preventDefault();

    setSavingDentist(true);
    setDentistFormError("");

    try {
      const nuevoOdontologo = await registrarOdontologo(dentistForm);

      setDentists((prev) => [nuevoOdontologo, ...prev]);
      setShowDentistForm(false);

      setDentistForm({
        nombres: "",
        apellidos: "",
        especialidad: "",
        dni: "",
        telefono: "",
        correo: "",
      });

      setMessage("Odontólogo registrado correctamente.");
    } catch (error) {
      setDentistFormError(error.message);
    } finally {
      setSavingDentist(false);
    }
  };

  // Mostrar odontólogos
  const renderDentists = () => (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <h3>Gestión de odontólogos</h3>
          <p>Profesionales registrados en PostgreSQL.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setDentistFormError("");
            setShowDentistForm(true);
          }}
        >
          + Nuevo odontólogo
        </button>
      </div>

      {loadingDentists ? (
        <p className="empty">Cargando odontólogos...</p>
      ) : dentistError ? (
        <p className="empty">{dentistError}</p>
      ) : dentists.length === 0 ? (
        <p className="empty">No hay odontólogos registrados.</p>
      ) : (
        <div className="dentist-grid">
          {dentists.map((dentist) => (
            <div
              className="dentist-card"
              key={dentist.id_odontologo}
            >
              <div className="dentist-avatar">✚</div>

              <h4>
                {dentist.nombres} {dentist.apellidos}
              </h4>

              <p>{dentist.especialidad}</p>

              <span>
                {dentist.estado ? "Profesional activo" : "Inactivo"}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  // Reportes
  const renderReports = () => (
    <section className="content-card">
      <div className="section-heading">
        <div>
          <h3>Resumen de indicadores</h3>
          <p>Información general de la actividad registrada.</p>
        </div>
      </div>

      <div className="report-list">
        <div>
          <span>Pacientes registrados</span>
          <strong>{patients.length}</strong>
        </div>

        <div>
          <span>Odontólogos registrados</span>
          <strong>{dentists.length}</strong>
        </div>

        <div>
          <span>Total de citas</span>
          <strong>{appointments.length}</strong>
        </div>

        <div>
          <span>Citas pendientes</span>
          <strong>{pending}</strong>
        </div>

        <div>
          <span>Citas confirmadas</span>
          <strong>{confirmed}</strong>
        </div>
      </div>
    </section>
  );


  // ==========================================
// RENDERIZAR MÓDULO DE VENTAS
// ==========================================

const renderSales = () => {
  const ventasPendientes = ventas.filter(
    (venta) => venta.estado_pago === "Pendiente"
  );

  const ventasPagadas = ventas.filter(
    (venta) => venta.estado_pago === "Pagado"
  );

  return (
    <section className="content-card sales-page">
      <div className="section-heading">
        <div>
          <h3>Listado de ventas</h3>
          <p>Consulta y administra los pagos de los servicios odontológicos.</p>
        </div>

        <button
          type="button"
          className="primary-button"
          disabled={loadingVentas}
          onClick={async () => {
            try {
              setLoadingVentas(true);
              setErrorVentas("");
              await generarVentas();
              setVentas(await obtenerVentas());
            } catch (error) {
              setErrorVentas(error.message);
            } finally {
              setLoadingVentas(false);
            }
          }}
        >
          {loadingVentas ? "Actualizando..." : "↻ Actualizar ventas"}
        </button>
      </div>

      {errorVentas && (
        <p className="form-error">{errorVentas}</p>
      )}

      <div className="sales-summary">
        <div className="sales-card">
          <span>Total de ventas</span>
          <strong>{ventas.length}</strong>
          <small>Ventas registradas</small>
        </div>

        <div className="sales-card sales-pending">
          <span>Pagos pendientes</span>
          <strong>{ventasPendientes.length}</strong>
          <small>Esperando confirmación</small>
        </div>

        <div className="sales-card sales-paid">
          <span>Pagos realizados</span>
          <strong>{ventasPagadas.length}</strong>
          <small>Pagos confirmados</small>
        </div>
      </div>

      <div className="sales-table-card">
        <div className="sales-table-title">
          <h3>Historial de pagos</h3>
          <span>{ventas.length} registros</span>
        </div>

        {loadingVentas ? (
          <p className="empty">Cargando ventas...</p>
        ) : ventas.length === 0 ? (
          <p className="empty">No hay ventas registradas.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>N.º Venta</th>
                  <th>Paciente</th>
                  <th>Odontólogo</th>
                  <th>Servicio</th>
                  <th>Monto</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {ventas.map((venta) => (
                  <tr key={venta.id_venta}>
                    <td>#{venta.id_venta}</td>
                    <td className="patient-name">
                      {venta.paciente || "-"}
                    </td>
                    <td>{venta.odontologo || "-"}</td>
                    <td>{venta.servicio || "-"}</td>
                    <td className="sales-amount">
                      S/ {Number(venta.monto).toFixed(2)}
                    </td>
                    <td>
                      <span className={`sales-status ${
                        venta.estado_pago === "Pagado"
                          ? "paid"
                          : "pending"
                      }`}>
                        {venta.estado_pago}
                      </span>
                    </td>
                    <td>
                      {venta.estado_pago === "Pendiente" ? (
                        <button
                          type="button"
                          className="primary-button sales-action"
                          onClick={() => {
                            setVentaSeleccionada(venta);
                            setMostrarConfirmacionPago(true);
                          }}
                        >
                          Pagar
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => {
                            setVentaSeleccionada(venta);
                            setMostrarVoucher(true);
                          }}
                        >
                          Ver voucher
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

  const pageTitles = {
    dashboard: "Panel principal",
    appointments: "Gestión de citas",
    patients: "Gestión de pacientes",
    dentists: "Gestión de odontólogos",
    reports: "Reportes",
    sales: "Gestión de ventas",
  };

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">✚</div>
          <div>
            <h1>Centro Odontológico</h1>
            <span>Sistema de gestión</span>
          </div>
        </div>

        <div className="menu-label">MENÚ PRINCIPAL</div>

        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => {
                setActivePage(item.id);
                setSidebarOpen(false);
                setMessage("");
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">♡</div>
            <strong>Centro Odontológico</strong>
            <p>
              Gestiona tus citas de manera sencilla y organizada.
            </p>
          </div>

          <span className="version">
            Sistema web · Versión inicial
          </span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              ☰
            </button>

            <div>
              <p className="breadcrumb">Centro Odontológico /</p>
              <h2>{pageTitles[activePage]}</h2>
            </div>
          </div>

          <div className="user-profile">
            <div className="user-avatar">A</div>
            <div className="user-info">
              <strong>Administrador</strong>
              <span>Panel administrativo</span>
            </div>
          </div>
        </header>

        <div className="page-content">
          {message && (
            <div className="feedback-message">
              {message}
              <button onClick={() => setMessage("")}>×</button>
            </div>
          )}

          {activePage === "dashboard" && renderDashboard()}

          {activePage === "appointments" && (
            <section className="content-card">
              <div className="section-heading">
                <div>
                  <h3>Listado de citas</h3>
                  <p>
                    Consulta y administra las reservas registradas.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => setShowForm(true)}
                >
                  + Nueva cita
                </button>
              </div>

              <div className="appointment-tabs">
                <button
                  className={
                    appointmentTab === "active" ? "tab-active" : ""
                  }
                  onClick={() => {
                    setAppointmentTab("active");
                    setFilterStatus("Todas");
                  }}
                >
                  Citas activas
                  <span>
                    {
                      appointments.filter((c) =>
                        ["Pendiente", "Confirmada"].includes(c.status)
                      ).length
                    }
                  </span>
                </button>

                <button
                  className={
                    appointmentTab === "history" ? "tab-active" : ""
                  }
                  onClick={() => {
                    setAppointmentTab("history");
                    setFilterStatus("Todas");
                  }}
                >
                  Historial de citas
                  <span>
                    {
                      appointments.filter((c) =>
                        ["Atendida", "Cancelada"].includes(c.status)
                      ).length
                    }
                  </span>
                </button>
              </div>

              <div className="appointment-filters">
                <input
                  type="text"
                  placeholder="Buscar cita por nombre del paciente..."
                  value={searchAppointment}
                  onChange={(e) =>
                    setSearchAppointment(e.target.value)
                  }
                />

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="Todas">Todos los estados</option>
                  <option value="Pendiente">Pendientes</option>
                  <option value="Confirmada">Confirmadas</option>
                  <option value="Cancelada">Canceladas</option>
                  <option value="Atendida">Atendidas</option>
                </select>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setSearchAppointment("");
                    setFilterStatus("Todas");
                  }}
                >
                  Limpiar filtros
                </button>
              </div>

              {renderAppointments(undefined, appointmentTab)}
            </section>
          )}

          {activePage === "patients" && renderPatients()}
          {activePage === "dentists" && renderDentists()}
          {activePage === "reports" && renderReports()}
          {activePage === "sales" && renderSales()}
        </div>
      </main>

      {/* MODAL PARA REGISTRAR NUEVA CITA */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3>Programar nueva cita</h3>
                <p>
                  Completa los datos para registrar una reserva.
                </p>
              </div>

              <button
                className="close-button"
                onClick={() => {
                  setShowForm(false);
                  setMessage("");
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAppointment}>
              <div className="form-group">
                <label>Paciente</label>

                <select
                  name="patient"
                  value={form.patient}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Seleccionar paciente</option>

                  {patients.map((patient) => (
                    <option
                      key={patient.id_paciente}
                      value={patient.id_paciente}
                    >
                      {patient.nombres} {patient.apellidos}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Odontólogo</label>

                <select
                  name="dentist"
                  value={form.dentist}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Seleccionar odontólogo</option>

                  {dentists
                    .filter((dentist) => dentist.estado)
                    .map((dentist) => (
                      <option
                        key={dentist.id_odontologo}
                        value={dentist.id_odontologo}
                      >
                        {dentist.nombres} {dentist.apellidos}
                      </option>
                    ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Fecha de la cita</label>

                  <input
                    type="date"
                    name="date"
                    min={today}
                    value={form.date}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Hora</label>

                  <input
                    type="time"
                    name="time"
                    value={form.time}
                    onChange={handleFormChange}
                    required
                  />
                </div>
              </div>

              {/* SELECCIONAR TRATAMIENTO */}
              <div className="form-group">
                <label>Tratamiento odontológico</label>

                <select
                  name="id_servicio"
                  value={form.id_servicio}
                  onChange={handleFormChange}
                  required
                  disabled={loadingServicios}
                >
                  <option value="">
                    {loadingServicios
                      ? "Cargando tratamientos..."
                      : "Seleccionar tratamiento"}
                  </option>

                  {servicios.map((servicio) => (
                    <option
                      key={servicio.id_servicio}
                      value={servicio.id_servicio}
                    >
                      {servicio.nombre} - S/{" "}
                      {Number(servicio.precio).toFixed(2)}
                    </option>
                  ))}
                </select>

                {form.id_servicio && (
                  <p className="form-note">
                    Precio del tratamiento: S/{" "}
                    {Number(
                      servicios.find(
                        (s) =>
                          String(s.id_servicio) === form.id_servicio
                      )?.precio || 0
                    ).toFixed(2)}
                  </p>
                )}
              </div>

              <div className="form-note">
                La cita se registrará inicialmente como pendiente.
              </div>

              {appointmentError && (
                <p className="form-error" role="alert">
                  {appointmentError}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={savingAppointment || loadingServicios}
                >
                  {savingAppointment
                    ? "Registrando..."
                    : "Registrar cita"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PARA EDITAR CITAS */}
      {showEditForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3>Editar cita odontológica</h3>
                <p>Modifica los datos de la reserva.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowEditForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleEditAppointment}>
              <div className="form-group">
                <label>Paciente</label>

                <select
                  name="patient"
                  value={editForm.patient}
                  onChange={handleEditChange}
                  required
                >
                  <option value="">Seleccionar paciente</option>

                  {patients.map((patient) => (
                    <option
                      key={patient.id_paciente}
                      value={patient.id_paciente}
                    >
                      {patient.nombres} {patient.apellidos}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Odontólogo</label>

                <select
                  name="dentist"
                  value={editForm.dentist}
                  onChange={handleEditChange}
                  required
                >
                  <option value="">Seleccionar odontólogo</option>

                  {dentists
                    .filter(
                      (dentist) =>
                        dentist.estado ||
                        String(dentist.id_odontologo) ===
                          editForm.dentist
                    )
                    .map((dentist) => (
                      <option
                        key={dentist.id_odontologo}
                        value={dentist.id_odontologo}
                      >
                        {dentist.nombres} {dentist.apellidos}
                      </option>
                    ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Fecha de la cita</label>

                  <input
                    type="date"
                    name="date"
                    value={editForm.date}
                    onChange={handleEditChange}
                    min={today}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Hora</label>

                  <input
                    type="time"
                    name="time"
                    value={editForm.time}
                    onChange={handleEditChange}
                    required
                  />
                </div>
              </div>

              {/* SELECCIONAR TRATAMIENTO AL EDITAR */}
              <div className="form-group">
                <label>Tratamiento odontológico</label>

                <select
                  name="id_servicio"
                  value={editForm.id_servicio}
                  onChange={handleEditChange}
                  required
                  disabled={loadingServicios}
                >
                  <option value="">
                    {loadingServicios
                      ? "Cargando tratamientos..."
                      : "Seleccionar tratamiento"}
                  </option>

                  {servicios.map((servicio) => (
                    <option
                      key={servicio.id_servicio}
                      value={servicio.id_servicio}
                    >
                      {servicio.nombre} - S/{" "}
                      {Number(servicio.precio).toFixed(2)}
                    </option>
                  ))}
                </select>

                {editForm.id_servicio && (
                  <p className="form-note">
                    Precio del tratamiento: S/{" "}
                    {Number(
                      servicios.find(
                        (s) =>
                          String(s.id_servicio) ===
                          editForm.id_servicio
                      )?.precio || 0
                    ).toFixed(2)}
                  </p>
                )}
              </div>

              {editError && (
                <p className="form-error" role="alert">
                  {editError}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowEditForm(false)}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={savingEdit || loadingServicios}
                >
                  {savingEdit ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PARA VER DETALLES DE LA CITA */}
      {mostrarDetalles && citaSeleccionada && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3>Detalles de la cita</h3>
                <p>Información de la atención odontológica.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setMostrarDetalles(false)}
              >
                ×
              </button>
            </div>

            <div className="form-group">
              <label>Paciente</label>
              <input value={citaSeleccionada.patient} readOnly />
            </div>

            <div className="form-group">
              <label>Odontólogo</label>
              <input value={citaSeleccionada.dentist} readOnly />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Fecha de la cita</label>
                <input value={citaSeleccionada.date} readOnly />
              </div>

              <div className="form-group">
                <label>Hora</label>
                <input value={citaSeleccionada.time} readOnly />
              </div>
            </div>

            <div className="form-group">
              <label>Tratamiento odontológico</label>
              <input
                value={
                  citaSeleccionada.service ||
                  citaSeleccionada.reason ||
                  "-"
                }
                readOnly
              />
            </div>

            {citaSeleccionada.price != null && (
              <div className="form-group">
                <label>Precio del tratamiento</label>
                <input
                  value={`S/ ${Number(
                    citaSeleccionada.price
                  ).toFixed(2)}`}
                  readOnly
                />
              </div>
            )}

            <div className="form-group">
              <label>Estado de la cita</label>
              <input value={citaSeleccionada.status} readOnly />
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="primary-button"
                onClick={() => setMostrarDetalles(false)}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA REGISTRAR PACIENTE */}
      {showPatientForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3>Registrar nuevo paciente</h3>
                <p>Completa la información del paciente.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowPatientForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleRegisterPatient}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nombres</label>
                  <input
                    name="nombres"
                    value={patientForm.nombres}
                    onChange={handlePatientChange}
                    required
                    maxLength={100}
                  />
                </div>

                <div className="form-group">
                  <label>Apellidos</label>
                  <input
                    name="apellidos"
                    value={patientForm.apellidos}
                    onChange={handlePatientChange}
                    required
                    maxLength={100}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>DNI</label>
                  <input
                    name="dni"
                    value={patientForm.dni}
                    onChange={handlePatientChange}
                    maxLength={8}
                    pattern="[0-9]{8}"
                    title="Ingresa exactamente 8 dígitos"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    name="telefono"
                    value={patientForm.telefono}
                    onChange={handlePatientChange}
                    maxLength={15}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Correo electrónico</label>
                <input
                  type="email"
                  name="correo"
                  value={patientForm.correo}
                  onChange={handlePatientChange}
                />
              </div>

              <div className="form-group">
                <label>Fecha de nacimiento</label>
                <input
                  type="date"
                  name="fecha_nacimiento"
                  value={patientForm.fecha_nacimiento}
                  onChange={handlePatientChange}
                />
              </div>

              {patientFormError && (
                <p className="form-error" role="alert">
                  {patientFormError}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowPatientForm(false)}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={savingPatient}
                >
                  {savingPatient
                    ? "Guardando..."
                    : "Registrar paciente"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PARA VER INFORMACIÓN DEL PACIENTE */}
      {showPatientDetails && selectedPatient && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3>Información del paciente</h3>
                <p>Datos personales e información médica.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowPatientDetails(false)}
              >
                ×
              </button>
            </div>

            <h4>Datos personales</h4>

            <div className="form-group">
              <label>Nombre completo</label>
              <input
                value={`${selectedPatient.nombres} ${selectedPatient.apellidos}`}
                readOnly
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>DNI</label>
                <input value={selectedPatient.dni || ""} readOnly />
              </div>

              <div className="form-group">
                <label>Teléfono</label>
                <input
                  value={selectedPatient.telefono || "-"}
                  readOnly
                />
              </div>
            </div>

            <div className="form-group">
              <label>Correo electrónico</label>
              <input
                value={selectedPatient.correo || "-"}
                readOnly
              />
            </div>

            <div className="form-group">
              <label>Fecha de nacimiento</label>
              <input
                value={
                  selectedPatient.fecha_nacimiento
                    ? String(
                        selectedPatient.fecha_nacimiento
                      ).slice(0, 10)
                    : "-"
                }
                readOnly
              />
            </div>

            <h4>Información médica</h4>

            <div className="form-group">
              <label>Alergias a medicamentos</label>
              <textarea
                value={
                  selectedPatient.alergias_medicamentos ||
                  "No registradas"
                }
                readOnly
              />
            </div>

            <div className="form-group">
              <label>Antecedentes médicos</label>
              <textarea
                value={
                  selectedPatient.antecedentes_medicos ||
                  "No registrados"
                }
                readOnly
              />
            </div>

            <div className="form-group">
              <label>Observaciones</label>
              <textarea
                value={
                  selectedPatient.observaciones ||
                  "Sin observaciones"
                }
                readOnly
              />
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="primary-button"
                onClick={() => setShowPatientDetails(false)}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA EDITAR PACIENTE */}
      {showEditPatient && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3>Editar paciente</h3>
                <p>Actualiza los datos personales y médicos.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowEditPatient(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleEditPatient}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nombres</label>
                  <input
                    name="nombres"
                    value={patientForm.nombres}
                    onChange={handlePatientChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Apellidos</label>
                  <input
                    name="apellidos"
                    value={patientForm.apellidos}
                    onChange={handlePatientChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>DNI</label>
                  <input
                    name="dni"
                    value={patientForm.dni}
                    onChange={handlePatientChange}
                    maxLength={8}
                    pattern="[0-9]{8}"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    name="telefono"
                    value={patientForm.telefono}
                    onChange={handlePatientChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Correo electrónico</label>
                <input
                  type="email"
                  name="correo"
                  value={patientForm.correo}
                  onChange={handlePatientChange}
                />
              </div>

              <div className="form-group">
                <label>Fecha de nacimiento</label>
                <input
                  type="date"
                  name="fecha_nacimiento"
                  value={patientForm.fecha_nacimiento}
                  onChange={handlePatientChange}
                />
              </div>

              <h4>Información médica</h4>

              <div className="form-group">
                <label>Alergias a medicamentos</label>
                <textarea
                  name="alergias_medicamentos"
                  value={patientForm.alergias_medicamentos}
                  onChange={handlePatientChange}
                  rows={2}
                />
              </div>

              <div className="form-group">
                <label>Antecedentes médicos</label>
                <textarea
                  name="antecedentes_medicos"
                  value={patientForm.antecedentes_medicos}
                  onChange={handlePatientChange}
                  rows={2}
                />
              </div>

              <div className="form-group">
                <label>Observaciones</label>
                <textarea
                  name="observaciones"
                  value={patientForm.observaciones}
                  onChange={handlePatientChange}
                  rows={2}
                />
              </div>

              {patientFormError && (
                <p className="form-error">{patientFormError}</p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowEditPatient(false)}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={savingPatientEdit}
                >
                  {savingPatientEdit
                    ? "Guardando..."
                    : "Guardar cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FORMULARIO DE REGISTRO DE ODONTÓLOGOS */}
      {showDentistForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h3>Registrar nuevo odontólogo</h3>
                <p>Completa la información del profesional.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowDentistForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleRegisterDentist}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nombres</label>
                  <input
                    type="text"
                    name="nombres"
                    value={dentistForm.nombres}
                    onChange={handleDentistChange}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Apellidos</label>
                  <input
                    type="text"
                    name="apellidos"
                    value={dentistForm.apellidos}
                    onChange={handleDentistChange}
                    maxLength={100}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Especialidad</label>
                <input
                  type="text"
                  name="especialidad"
                  value={dentistForm.especialidad}
                  onChange={handleDentistChange}
                  placeholder="Ej. Ortodoncia"
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>DNI</label>
                  <input
                    type="text"
                    name="dni"
                    value={dentistForm.dni}
                    onChange={handleDentistChange}
                    maxLength={8}
                    pattern="[0-9]{8}"
                    title="Ingresa exactamente 8 dígitos"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    type="text"
                    name="telefono"
                    value={dentistForm.telefono}
                    onChange={handleDentistChange}
                    maxLength={15}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Correo electrónico</label>
                <input
                  type="email"
                  name="correo"
                  value={dentistForm.correo}
                  onChange={handleDentistChange}
                />
              </div>

              {dentistFormError && (
                <p className="form-error" role="alert">
                  {dentistFormError}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowDentistForm(false)}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={savingDentist}
                >
                  {savingDentist
                    ? "Guardando..."
                    : "Registrar odontólogo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
              {/* MODAL DE CONFIRMACION DE PAGO */}
      {mostrarConfirmacionPago && ventaSeleccionada && (
        <div className="modal-overlay">
          <div className="modal sales-modal">

            <div className="modal-header">
              <div>
                <h3>Confirmar pago</h3>
                <p>Verifica los datos antes de registrar el pago.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setMostrarConfirmacionPago(false)}
              >
                ×
              </button>
            </div>

            <div className="sales-payment-detail">
              <div>
                <span>Paciente</span>
                <strong>{ventaSeleccionada.paciente || "-"}</strong>
              </div>

              <div>
                <span>Servicio odontológico</span>
                <strong>{ventaSeleccionada.servicio || "-"}</strong>
              </div>

              <div>
                <span>Número de venta</span>
                <strong>#{ventaSeleccionada.id_venta}</strong>
              </div>

              <div className="sales-total">
                <span>Total a pagar</span>
                <strong>
                  S/ {Number(ventaSeleccionada.monto).toFixed(2)}
                </strong>
              </div>
            </div>

            {errorVentas && (
              <p className="form-error">{errorVentas}</p>
            )}

            <p className="sales-confirm-note">
              ¿Confirmas que el paciente realizó este pago?
            </p>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setMostrarConfirmacionPago(false)}
                disabled={procesandoPago}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={handleConfirmarPago}
                disabled={procesandoPago}
              >
                {procesandoPago
                  ? "Procesando..."
                  : "Pagar y aceptar"}
              </button>
            </div>

          </div>
        </div>
      )}


            {/* MODAL DEL VOUCHER */}
      {mostrarVoucher && ventaSeleccionada && (
        <div className="modal-overlay">
          <div className="modal sales-modal">

            <div className="modal-header no-print">
              <div>
                <h3>Voucher de pago</h3>
                <p>Comprobante de pago del servicio odontológico.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setMostrarVoucher(false)}
              >
                ×
              </button>
            </div>

            <div className="voucher-content">

              <div className="voucher-brand">
                <div className="brand-icon">✚</div>
                <h2>Centro Odontológico</h2>
                <p>Comprobante de pago</p>
              </div>

              <div className="voucher-success">
                ✓ PAGO CONFIRMADO
              </div>

              <div className="voucher-row">
                <span>N.º de venta</span>
                <strong>#{ventaSeleccionada.id_venta}</strong>
              </div>

              <div className="voucher-row">
                <span>Paciente</span>
                <strong>{ventaSeleccionada.paciente || "-"}</strong>
              </div>

              <div className="voucher-row">
                <span>Odontólogo</span>
                <strong>{ventaSeleccionada.odontologo || "-"}</strong>
              </div>

              <div className="voucher-row">
                <span>Servicio</span>
                <strong>{ventaSeleccionada.servicio || "-"}</strong>
              </div>

              <div className="voucher-row">
                <span>Fecha de pago</span>
                <strong>
                  {ventaSeleccionada.fecha_pago
                    ? new Date(
                        ventaSeleccionada.fecha_pago
                      ).toLocaleString("es-PE")
                    : "Registrado"}
                </strong>
              </div>

              <div className="voucher-total">
                <span>TOTAL PAGADO</span>
                <strong>
                  S/ {Number(ventaSeleccionada.monto).toFixed(2)}
                </strong>
              </div>

              <p className="voucher-thanks">
                Gracias por confiar en nuestro Centro Odontológico.
              </p>

            </div>

            <div className="modal-actions no-print">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setMostrarVoucher(false)}
              >
                Cerrar
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={() => window.print()}
              >
                Imprimir voucher
              </button>
            </div>

          </div>
        </div>
      )}


    </div>
  );
}



      

export default App;