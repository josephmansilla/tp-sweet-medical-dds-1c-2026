export function Paso1({
                                  searchType, setSearchType,
                                  searchValue, setSearchValue,
                                  sede, setSede,
                                  availableServicios, availableMedicos, availableSedes,
                                  searching, loading,
                                  onSearch, onReset,
                              }) {
    return (
        <form className="advanced-filters" onSubmit={onSearch} role="search" aria-label="Búsqueda avanzada de turnos">
            <div className="wizard-step-title" id="step1-title">Paso 1: ¿Cómo preferís buscar tu turno?</div>

            <div className="wizard-search-type" role="radiogroup" aria-labelledby="step1-title">
                <label className={`radio-card ${searchType === "especialidad" ? "active" : ""}`}>
                    <input
                        type="radio" name="searchType" value="especialidad"
                        checked={searchType === "especialidad"}
                        onChange={() => { setSearchType("especialidad"); setSearchValue(""); }}
                    />
                    <span>Buscar por Especialidad o Práctica</span>
                </label>
                <label className={`radio-card ${searchType === "medico" ? "active" : ""}`}>
                    <input
                        type="radio" name="searchType" value="medico"
                        checked={searchType === "medico"}
                        onChange={() => { setSearchType("medico"); setSearchValue(""); }}
                    />
                    <span>Buscar por Médico</span>
                </label>
            </div>

            <div className="advanced-filters__grid">
                <label className="form-field">
                    <span>{searchType === "especialidad" ? "Seleccionar Especialidad / Servicio" : "Nombre del Médico"}</span>
                    {searchType === "especialidad" ? (
                        <select
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            aria-label="Seleccionar servicio o especialidad"
                            className="form-select"
                            required
                        >
                            <option value="">-- Seleccione un servicio --</option>
                            {availableServicios.map((s, idx) => (
                                <option key={idx} value={s}>{s}</option>
                            ))}
                        </select>
                    ) : (
                        <>
                            <input
                                type="text"
                                placeholder="Ej. Juan Pérez"
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                aria-label="Ingresar nombre del médico"
                                list="medicos-list"
                                required
                            />
                            <datalist id="medicos-list">
                                {availableMedicos.map((m, idx) => (
                                    <option key={idx} value={m} />
                                ))}
                            </datalist>
                        </>
                    )}
                </label>

                <label className="form-field">
                    <span>Sede (Opcional)</span>
                    <select
                        value={sede}
                        onChange={(e) => setSede(e.target.value)}
                        aria-label="Filtrar por sede"
                        className="form-select"
                    >
                        <option value="">Todas las sedes</option>
                        {availableSedes.map((s, idx) => (
                            <option key={idx} value={s}>{s}</option>
                        ))}
                    </select>
                </label>
            </div>

            <div className="advanced-filters__actions">
                <button type="button" className="btn-ghost" onClick={onReset} disabled={searching || loading}>
                    Limpiar
                </button>
                <button type="submit" className="primary-button" disabled={searching || loading}>
                    {searching ? "Buscando..." : "Siguiente"}
                </button>
            </div>
        </form>
    );
}