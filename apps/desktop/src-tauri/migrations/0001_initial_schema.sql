-- Gentle Health Care - Initial Database Schema
-- Version: 0.1
-- Description: Core tables for emotional accompaniment app

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PerfilLocal - Single local profile per installation
CREATE TABLE perfil_local (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre_visual VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Consentimientos - User consent records
CREATE TABLE consentimientos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    perfil_id UUID NOT NULL REFERENCES perfil_local(id) ON DELETE CASCADE,
    tipo VARCHAR(100) NOT NULL, -- e.g., 'emotional_tracking', 'voice_processing', 'data_export'
    estado VARCHAR(50) NOT NULL DEFAULT 'activo', -- 'activo', 'revocado'
    fecha_inicio TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_revocacion TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}',
    UNIQUE(perfil_id, tipo)
);

-- 3. RegistrosEmocionales - Emotional check-in records
CREATE TABLE registros_emocionales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    perfil_id UUID NOT NULL REFERENCES perfil_local(id) ON DELETE CASCADE,
    consentimiento_id UUID REFERENCES consentimientos(id) ON DELETE SET NULL,
    fecha_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    estado_emocional VARCHAR(50) NOT NULL, -- 'very_low', 'low', 'neutral', 'good', 'very_good'
    nivel_estres SMALLINT NOT NULL CHECK (nivel_estres BETWEEN 1 AND 10),
    nivel_energia SMALLINT NOT NULL CHECK (nivel_energia BETWEEN 1 AND 10),
    categorias_emocionales TEXT[] DEFAULT '{}',
    comentario TEXT,
    metadata JSONB DEFAULT '{}',
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. FactoresDesencadenantes - Stress triggers
CREATE TABLE factores_desencadenantes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registro_id UUID NOT NULL REFERENCES registros_emocionales(id) ON DELETE CASCADE,
    factor VARCHAR(255) NOT NULL,
    comentario TEXT,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. ConfigProtocolos - Protocol configurations
CREATE TABLE config_protocolos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    perfil_id UUID NOT NULL REFERENCES perfil_local(id) ON DELETE CASCADE,
    protocolo VARCHAR(100) NOT NULL, -- e.g., 'burnout_prevention', 'crisis_support', 'checkin_reminder'
    configuracion JSONB NOT NULL DEFAULT '{}',
    estado VARCHAR(50) NOT NULL DEFAULT 'activo', -- 'activo', 'inactivo', 'pausado'
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(perfil_id, protocolo)
);

-- 6. PreferenciasRetencion - Data retention preferences
CREATE TABLE preferencias_retencion (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    perfil_id UUID NOT NULL REFERENCES perfil_local(id) ON DELETE CASCADE,
    tipo_dato VARCHAR(100) NOT NULL, -- e.g., 'registros_emocionales', 'factores_desencadenantes', 'voice_recordings'
    politica VARCHAR(50) NOT NULL, -- 'manual', 'automatic', 'legal_minimum'
    duracion INTERVAL, -- e.g., '1 year', '7 years'
    estado VARCHAR(50) NOT NULL DEFAULT 'activo',
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(perfil_id, tipo_dato)
);

-- 7. ActividadesBienestar - Wellness activities
CREATE TABLE actividades_bienestar (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    perfil_id UUID NOT NULL REFERENCES perfil_local(id) ON DELETE CASCADE,
    tipo VARCHAR(100) NOT NULL, -- 'break', 'exercise', 'reflection', 'checkin', 'voice_session'
    inicio TIMESTAMPTZ NOT NULL,
    fin TIMESTAMPTZ,
    estado VARCHAR(50) NOT NULL DEFAULT 'en_progreso', -- 'en_progreso', 'completada', 'cancelada'
    consentimiento_id UUID REFERENCES consentimientos(id) ON DELETE SET NULL,
    metadata JSONB DEFAULT '{}',
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. StressLog - Stress monitoring (separate from emotional records)
CREATE TABLE stress_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    perfil_id UUID NOT NULL REFERENCES perfil_local(id) ON DELETE CASCADE,
    nivel SMALLINT NOT NULL CHECK (nivel BETWEEN 1 AND 10),
    triggers TEXT[] DEFAULT '{}',
    contexto TEXT,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. BreakSession - Active breaks / pauses
CREATE TABLE break_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    perfil_id UUID NOT NULL REFERENCES perfil_local(id) ON DELETE CASCADE,
    tipo VARCHAR(50) NOT NULL, -- 'micro', 'short', 'long', 'custom'
    duracion_minutos SMALLINT NOT NULL CHECK (duracion_minutos > 0),
    iniciado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completado_en TIMESTAMPTZ,
    completado BOOLEAN NOT NULL DEFAULT FALSE,
    metadata JSONB DEFAULT '{}'
);

-- 10. ImpostorExercise - Impostor syndrome exercises
CREATE TABLE impostor_exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    perfil_id UUID NOT NULL REFERENCES perfil_local(id) ON DELETE CASCADE,
    tipo VARCHAR(50) NOT NULL, -- 'reframing', 'evidence_log', 'strengths_inventory', 'growth_mindset'
    prompt TEXT NOT NULL,
    respuesta TEXT,
    completado BOOLEAN NOT NULL DEFAULT FALSE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completado_en TIMESTAMPTZ
);

-- 11. Reflection - Personal reflections
CREATE TABLE reflections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    perfil_id UUID NOT NULL REFERENCES perfil_local(id) ON DELETE CASCADE,
    tipo VARCHAR(50) NOT NULL, -- 'gratitude', 'achievement', 'challenge', 'learning', 'free_form'
    contenido TEXT NOT NULL,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. UserPreferences - User preferences (cached from Engram)
CREATE TABLE user_preferences (
    perfil_id UUID PRIMARY KEY REFERENCES perfil_local(id) ON DELETE CASCADE,
    idioma VARCHAR(10) NOT NULL DEFAULT 'es',
    zona_horaria VARCHAR(50) NOT NULL DEFAULT 'UTC',
    horario_inicio_trabajo TIME NOT NULL DEFAULT '09:00',
    horario_fin_trabajo TIME NOT NULL DEFAULT '18:00',
    recordatorios_pausa BOOLEAN NOT NULL DEFAULT TRUE,
    intervalo_pausa_minutos SMALLINT NOT NULL DEFAULT 90,
    seguimiento_estres BOOLEAN NOT NULL DEFAULT TRUE,
    apoyo_impostor BOOLEAN NOT NULL DEFAULT TRUE,
    prompts_reflexion BOOLEAN NOT NULL DEFAULT TRUE,
    monitoreo_burnout BOOLEAN NOT NULL DEFAULT TRUE,
    notificaciones BOOLEAN NOT NULL DEFAULT TRUE,
    tema VARCHAR(20) NOT NULL DEFAULT 'system', -- 'light', 'dark', 'system'
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_registros_emocionales_perfil_fecha ON registros_emocionales(perfil_id, fecha_hora DESC);
CREATE INDEX idx_registros_emocionales_fecha ON registros_emocionales(fecha_hora DESC);
CREATE INDEX idx_stress_logs_perfil_fecha ON stress_logs(perfil_id, fecha_creacion DESC);
CREATE INDEX idx_break_sessions_perfil_completado ON break_sessions(perfil_id, completado, iniciado_en DESC);
CREATE INDEX idx_impostor_exercises_perfil_completado ON impostor_exercises(perfil_id, completado, creado_en DESC);
CREATE INDEX idx_reflections_perfil_fecha ON reflections(perfil_id, fecha_creacion DESC);
CREATE INDEX idx_actividades_bienestar_perfil_inicio ON actividades_bienestar(perfil_id, inicio DESC);
CREATE INDEX idx_consentimientos_perfil_tipo ON consentimientos(perfil_id, tipo);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha_actualizacion = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_perfil_local_updated_at BEFORE UPDATE ON perfil_local
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_registros_emocionales_updated_at BEFORE UPDATE ON registros_emocionales
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_config_protocolos_updated_at BEFORE UPDATE ON config_protocolos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_preferencias_retencion_updated_at BEFORE UPDATE ON preferencias_retencion
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_actividades_bienestar_updated_at BEFORE UPDATE ON actividades_bienestar
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) - prepared for future multi-profile support
ALTER TABLE perfil_local ENABLE ROW LEVEL SECURITY;
ALTER TABLE consentimientos ENABLE ROW LEVEL SECURITY;
ALTER TABLE registros_emocionales ENABLE ROW LEVEL SECURITY;
ALTER TABLE factores_desencadenantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE config_protocolos ENABLE ROW LEVEL SECURITY;
ALTER TABLE preferencias_retencion ENABLE ROW LEVEL SECURITY;
ALTER TABLE actividades_bienestar ENABLE ROW LEVEL SECURITY;
ALTER TABLE stress_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE break_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE impostor_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE reflections ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Policies (permissive for single profile, can be restricted later)
CREATE POLICY "Allow all for current profile" ON perfil_local
    FOR ALL USING (true);

CREATE POLICY "Allow all for current profile" ON consentimientos
    FOR ALL USING (true);

CREATE POLICY "Allow all for current profile" ON registros_emocionales
    FOR ALL USING (true);

CREATE POLICY "Allow all for current profile" ON factores_desencadenantes
    FOR ALL USING (true);

CREATE POLICY "Allow all for current profile" ON config_protocolos
    FOR ALL USING (true);

CREATE POLICY "Allow all for current profile" ON preferencias_retencion
    FOR ALL USING (true);

CREATE POLICY "Allow all for current profile" ON actividades_bienestar
    FOR ALL USING (true);

CREATE POLICY "Allow all for current profile" ON stress_logs
    FOR ALL USING (true);

CREATE POLICY "Allow all for current profile" ON break_sessions
    FOR ALL USING (true);

CREATE POLICY "Allow all for current profile" ON impostor_exercises
    FOR ALL USING (true);

CREATE POLICY "Allow all for current profile" ON reflections
    FOR ALL USING (true);

CREATE POLICY "Allow all for current profile" ON user_preferences
    FOR ALL USING (true);

-- Default profile and preferences
INSERT INTO perfil_local (id, nombre_visual) VALUES 
    (gen_random_uuid(), 'Usuario');

INSERT INTO user_preferences (perfil_id, idioma, zona_horaria)
SELECT id, 'es', 'UTC' FROM perfil_local LIMIT 1;