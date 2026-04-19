export const calcularDiasMora = (cuotas: any[]) => {
  const hoy = new Date();

  const vencidas = cuotas.filter(
    (c) => c.estado === "pendiente" && new Date(c.fecha_vencimiento) < hoy
  );

  if (vencidas.length === 0) return 0;

  const masAntigua = vencidas.sort(
    (a, b) =>
      new Date(a.fecha_vencimiento).getTime() -
      new Date(b.fecha_vencimiento).getTime()
  )[0];

  const diff =
    (hoy.getTime() - new Date(masAntigua.fecha_vencimiento).getTime()) /
    (1000 * 60 * 60 * 24);

  return Math.floor(diff);
};