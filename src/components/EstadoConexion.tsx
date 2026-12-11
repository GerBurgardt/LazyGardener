interface Props {
  online: boolean;
  ultimaComunicacion: string;
}

const formato = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZone: "America/Argentina/Buenos_Aires",
});

export default function EstadoConexion({ online, ultimaComunicacion }: Props) {
  const fecha = ultimaComunicacion
    ? formato.format(new Date(ultimaComunicacion))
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