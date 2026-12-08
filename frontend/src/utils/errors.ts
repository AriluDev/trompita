import axios from "axios";

/** Saca el mensaje que manda el backend ({ mensaje }) o usa uno por defecto. */
export const obtenerMensajeError = (error: unknown, porDefecto: string): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "No hay conexión con el servidor. Revisa que el backend esté encendido.";
    const mensaje = (error.response.data as { mensaje?: string } | undefined)?.mensaje;
    if (mensaje) return mensaje;
  }
  return porDefecto;
};
