interface Props {
  online: boolean;
  ultimaComunicacion: string;
}

export default function EstadoConexion({ online, ultimaComunicacion }: Props) {
  const fecha = ultimaComunicacion
    ? new Date(ultimaComunicacion).toLocaleString("es-AR", {
        timeZone: "America/Argentina/Buenos_Aires",
      })
    : "sin datos todavía";

  return (
    <div className="flex items-center gap-2 text-sm text-gray-600">
      <span
        className={`h-2.5 w-2.5 rounded-full ${online ? "bg-green-500" : "bg-red-500"}`}
      />
      <span>{online ? "Conectado" : "Sin conexión"}</span>
      <span className="text-gray-400">· Última comunicación: {fecha}</span>
    </div>
  );
}