import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";

// 🔧 Añadimos esta función auxiliar para asignar reglaNum si aún no viene con él
const asignarNumeroDeReglaPorMes = (data) => {
  const result = [...data];
  const reglasPorMes = {};

  result.forEach((item) => {
    if (item.inicioPeriodo) {
      const date = new Date(item.date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;

      if (!reglasPorMes[key]) {
        reglasPorMes[key] = 1;
      } else {
        reglasPorMes[key]++;
      }

      item.reglaNum = reglasPorMes[key];
    }
  });

  return result;
};

export default async function generatePDF(data) {
  try {
    let content = "<h1>Resumen Mensual</h1>";

    // 🔁 Asegurar que los items tengan reglaNum
    const sortedData = data.sort((a, b) => new Date(a.date) - new Date(b.date));
    const dataConReglas = asignarNumeroDeReglaPorMes(sortedData);

    dataConReglas.forEach((item) => {
      let duracion = "";

      if (item.inicioPeriodo && item.finPeriodo) {
        const start = new Date(item.date);
        const end = new Date(item.date);
        duracion =
          `<br/>⏳ Duración: ${Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1} días`;
      }

      const reglaTexto = item.inicioPeriodo && item.reglaNum
        ? `Regla #${item.reglaNum} del mes`
        : "";

      content += `
        <p>
          <b>📅 ${item.date}</b><br/>
          ${item.inicioPeriodo ? `🩸 Inicio del periodo ${reglaTexto ? `(${reglaTexto})` : ""}<br/>` : ""}
          ${item.finPeriodo ? "✅ Fin del periodo<br/>" : ""}
          Flujo: ${item.flujo || "-"}<br/>
          Síntomas: ${item.sintomas || "-"}<br/>
          Flujo posterior: ${item.flujoPosterior || "-"}<br/>
          Olor raro: ${item.olorRaro || "-"}<br/>
          Náuseas: ${item.nauseas ? "Sí" : "No"}<br/>
          Notas: ${item.notas || "-"}<br/>
          Pastilla: ${item.pastillas ? "Sí" : "No"}<br/>
          Relación: ${item.relaciones ? "Sí" : "No"}
          ${duracion}
        </p>
        <hr/>
      `;
    });

    // 1️⃣ Generar PDF
    const { uri } = await Print.printToFileAsync({ html: content });

    // 2️⃣ Compartir directamente
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri);
    } else {
      Alert.alert("PDF generado", "Ruta: " + uri);
    }
  } catch (err) {
    Alert.alert("Error al generar PDF", err.message);
  }
}
