import axios from "axios";

/** Obtiene el mensaje del backend o del error; usa un texto alternativo si no hay detalle. */
export const obtenerMensajeError = (error: unknown, porDefecto: string): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "No hay conexión con el servidor. Revisa que el backend esté encendido.";
    const mensaje = (error.response.data as { mensaje?: string } | undefined)?.mensaje;
    if (mensaje) return mensaje;
  }
  if (error instanceof Error && error.message.trim()) return error.message;
  return porDefecto;
};
