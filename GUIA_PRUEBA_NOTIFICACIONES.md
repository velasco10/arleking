# 🔔 Guía de Prueba de Notificaciones

## 📱 Pasos para probar

### 1. **Actualiza la app desde el build**
```bash
# Genera un nuevo build con los cambios
eas build --platform android --profile preview

# O descarga directamente si ya lo compilaste
```

### 2. **Instala en tu dispositivo Android**
- Descarga el APK desde el link que proporciona EAS
- Abre en tu Android y instala

### 3. **Prueba en Ajustes**

#### Opción A: Prueba rápida (Test inmediato)
1. Abre la app → **Ajustes** (⚙️)
2. Busca sección "🔔 Notificaciones"
3. Activa el toggle **"Notificaciones"**
4. Si sale ventana de permisos, acepta
5. Verás un botón **"📬 Enviar notificación de prueba"**
6. Presiona el botón
7. **Deberías ver una notificación en unos segundos**

#### Opción B: Prueba de recordatorio diario
1. En **Notificaciones**, activa el toggle **"Recordatorio diario"**
2. Ajusta la hora/minutos con los botones + y −
3. Presiona **"Guardar hora"**
4. La notificación llegará a esa hora todos los días

#### Opción C: Recordatorios de objetivos
1. Ve a **Inicio** (🏠)
2. Crea un objetivo o edita uno existente
3. En el modal, configura una **hora de recordatorio**
4. Guarda el objetivo
5. La notificación llegará a esa hora

---

## 🔍 Cómo verificar si funciona

Abre la **Consola de Logs** (si tienes ADB):

```bash
adb logcat | grep -i "Notif"
```

Deberías ver mensajes como:
```
[Notif] Toggling daily reminder: {enabled: true, hour: 10, minute: 0}
[Notif] Solicitando permisos...
[Notif] Permisos otorgados: true
[Notif] Programando notificación diaria...
[Notif] Notificación programada con ID: abc123xyz
```

---

## ✅ Checklist de validación

- [ ] El botón "Enviar notificación de prueba" envía una notificación inmediata
- [ ] La notificación aparece en la bandeja del dispositivo
- [ ] Puedo activar/desactivar notificaciones con los toggles
- [ ] Puedo cambiar la hora del recordatorio diario
- [ ] Los cambios se guardan (persisten después de cerrar la app)
- [ ] Los logs muestran que se programan las notificaciones

---

## ❌ Si no funciona

### Problema: "La ventana de permisos aparece pero no hace nada"
**Solución:**
1. Ve a Ajustes del dispositivo → Aplicaciones → Arleking
2. Busca "Notificaciones" y acepta todos los permisos
3. Reinicia la app
4. Intenta de nuevo

### Problema: "No veo la notificación de prueba"
**Comprueba:**
1. ¿Está el sonido activado en tu dispositivo?
2. ¿Está la app instalada correctamente? (desinstala y reinstala)
3. Revisa la bandeja de notificaciones (desliza desde arriba)
4. Abre logcat y busca errores con `grep -i "error"`

### Problema: "El recordatorio diario no llega a la hora"
1. **Importante:** El dispositivo debe estar encendido a esa hora
2. La app no necesita estar abierta
3. El sistema debe estar encendido (no en modo avión)
4. Verifica que la hora sea correcta (formato 24h)

---

## 📊 Testing remoto (opcional)

Si tienes ADB instalado, puedes simular una notificación:

```bash
# Para enviar notificación inmediata al dispositivo
adb shell am broadcast -a "expo.notification.TEST" \
  --es "title" "Test" \
  --es "body" "Esto es una prueba"
```

---

## 🎯 Resumen rápido

1. **Notificación de prueba:** Ajustes → Activar notificaciones → Botón "Enviar prueba" → Deberías recibirla
2. **Recordatorio diario:** Mismo lugar → Activar "Recordatorio diario" → Guarda hora
3. **Logs:** `adb logcat | grep -i "Notif"` para depuración
