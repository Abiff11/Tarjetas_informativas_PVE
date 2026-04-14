// El componente ahora renderiza la vista en formato narrativo plano respetando el dise\u00f1o de oficio
export function CardDetail({ selectedCard }) {
  if (!selectedCard) {
    return (
      <section className="card empty-state">
        <div className="section-header">
          <div>
            <h2>Sin tarjeta seleccionada</h2>
            <p>Selecciona un registro de la tabla para ver su detalle.</p>
          </div>
        </div>
      </section>
    );
  }

  const formatFecha = (fechaStr) => {
    if (!fechaStr) return "PENDIENTE";
    // Forzamos "T12:00:00Z" para que no altere el d\u00eda por zonas horarias del cliente
    const date = new Date(fechaStr + "T12:00:00Z");
    const options = { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' };
    return date.toLocaleDateString('es-MX', options).toUpperCase();
  };

  const buildPrimerRespondienteText = () => {
    const grado = selectedCard.primerRespondienteGrado ? `${selectedCard.primerRespondienteGrado.toUpperCase()} ` : "";
    const nombre = selectedCard.primerRespondiente ? selectedCard.primerRespondiente.toUpperCase() : "NO ESPECIFICADO";
    const acompNum = typeof selectedCard.primerRespondienteAcompanantesCantidad === "number" ? selectedCard.primerRespondienteAcompanantesCantidad : 0;
    
    let acompLabel = "SIN ACOMPA\u00d1ANTES";
    if (acompNum === 1) {
      acompLabel = "CON UN MAS";
    } else if (acompNum > 1) {
      acompLabel = `CON ${acompNum} MAS`;
    }

    const unidad = selectedCard.primerRespondienteUnidad ? ` ABORDO DE LA UNIDAD ${selectedCard.primerRespondienteUnidad.toUpperCase()}` : "";
    
    return `${grado}${nombre} ${acompLabel}${unidad}.`;
  };

  const coordenadas =
    typeof selectedCard.latitud === "number" &&
    typeof selectedCard.longitud === "number"
      ? `${selectedCard.latitud.toFixed(6)}, ${selectedCard.longitud.toFixed(6)}`
      : "NO ESPECIFICADAS";

  return (
    <div className="dashboard-grid">
      <section className="card card--detail" style={{ fontFamily: "monospace", fontSize: "14px", lineHeight: "1.6", textTransform: "uppercase" }}>
        
        <div style={{ marginBottom: "2rem" }}>
          <p>DIRECCI\u00d3N GENERAL DE LA POLIC\u00cdA VIAL ESTATAL</p>
          <p>JEFATURA OPERATIVA</p>
          <p>SECTOR: {selectedCard.sector}</p>
          <p>FECHA: {formatFecha(selectedCard.fecha)}</p>
          <p>HORA DE INICIO {selectedCard.horaInicio} HORAS</p>
          <p>HORA DE TERMINO: {selectedCard.horaTermino || "PENDIENTE"}.</p>
          <p>NOMENCLATURA: {selectedCard.nomenclatura}.</p>
          <p>LUGAR {selectedCard.lugar}.</p>
          <p>DIRECCION GEOCODIFICADA: {selectedCard.direccionCompleta || "NO ESPECIFICADA"}.</p>
          <p>COORDENADAS: {coordenadas}.</p>
          <p>PRIMER RESPONDIENTE:</p>
          <p>{buildPrimerRespondienteText()}</p>
        </div>

        <div style={{ marginBottom: "2rem" }}>
          {selectedCard.vehiculos && selectedCard.vehiculos.map((v) => (
            <div key={v.numeroVehiculo} style={{ marginBottom: "1.5rem" }}>
              <p>VEHICULO {v.numeroVehiculo} {v.claseVehiculo}.</p>
              <p>MARCA : {v.marca || "NO ESPECIFICADO"}</p>
              <p>TIPO : {v.tipo || "NO ESPECIFICADO"}</p>
              <p>COLOR : {v.color || "NO ESPECIFICADO"}</p>
              <p>PLACAS : {v.placas || "SIN PLACAS"}</p>
              <p>ESTADO {v.estadoPlacas || "NO ESPECIFICADO"}.</p>
              <p>MODELO : {v.modelo || "NO ESPECIFICADO"}.</p>
              <p>NUMERO DE SERIE: {v.numeroSerie || "NO ESPECIFICADO"}</p>
              <p>CONDUCTOR: {v.conductorNombre || "NO ESPECIFICADO"}.</p>
              <p>EDAD: {v.conductorEdad !== null && v.conductorEdad !== undefined ? v.conductorEdad : "NO ESPECIFICADA"} A\u00d1OS.</p>
              <p>ESTADO CL\u00cdNICO: {v.estadoClinico || "NO ESPECIFICADO"}.</p>
              <p>DA\u00d1OS: {v.danos || "SIN DA\u00d1OS REGISTRADOS"}</p>
              <p>ESTIMADO DE DA\u00d1OS: ${v.estimadoDanos !== null && v.estimadoDanos !== undefined ? v.estimadoDanos : "0.00"}.</p>
              <p>ASEGURADORA {v.aseguradora || "NO ESPECIFICADA"}.</p>
              <p>DOMICILIO, {v.domicilio || "NO ESPECIFICADO"}</p>
              <p>PROPIEDAD DEL C.{v.propietarioNombre || "NO ESPECIFICADO"} DE {v.propietarioEdad !== null && v.propietarioEdad !== undefined ? v.propietarioEdad : "NO ESPECIFICADA"} A\u00d1OS.</p>
              <p>CAUSALIDAD: {v.causalidad || "NO ESPECIFICADA"}</p>
            </div>
          ))}
        </div>

        <div>
          <p>CAUSALIDAD: {selectedCard.causalidad || "NO ESPECIFICADA"}</p>
          <p>RESULTADOS: {selectedCard.resultados || "PENDIENTE"}.</p>
          <p>REFERENCIAS DEL LUGAR: {selectedCard.referencias || "NO ESPECIFICADAS"}.</p>
          <br/>
          <p>RESPETUOSAMENTE:</p>
          <p>EL POLIC\u00cdA VIAL ESTATAL ADSCRITO AL {selectedCard.elaboraAdscripcion || "NO ESPECIFICADO"}</p>
          <p>{selectedCard.elaboraGrado || ""} {selectedCard.elaboraNombre}.</p>
        </div>

      </section>
    </div>
  );
}

