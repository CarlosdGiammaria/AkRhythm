import * as Print from "expo-print"; 
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";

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
    const sortedData = data.sort((a, b) => new Date(a.date) - new Date(b.date));
    const dataConReglas = asignarNumeroDeReglaPorMes(sortedData);

    let content = `
      <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            background: #f9f9fb;
          }
          h1 {
            text-align: center;
            color: #6a1b9a;
            margin-bottom: 30px;
          }
          .card {
            background: #fff;
            border-radius: 12px;
            padding: 15px;
            margin-bottom: 15px;
            box-shadow: 0 2px 6px rgba(0,0,0,0.1);
          }
          .date {
            font-size: 16px;
            font-weight: bold;
            color: #333;
          }
          .highlight {
            color: #6a1b9a;
            font-weight: bold;
          }
          .row {
            margin: 5px 0;
            font-size: 14px;
          }
          .notes {
            background: #f3e5f5;
            padding: 8px;
            border-radius: 8px;
            font-style: italic;
            font-size: 13px;
          }
        </style>
      </head>
      <body>
        <h1>📊 Resumen Mensual</h1>
    `;

    dataConReglas.forEach((item) => {
      const reglaTexto =
        item.inicioPeriodo && item.reglaNum
          ? ` (Regla #${item.reglaNum} del mes)`
          : "";

      content += `
        <div class="card">
          <div class="date">📅 ${item.date}</div>
          ${item.inicioPeriodo ? `<div class="row highlight">🩸 Inicio del periodo ${reglaTexto}</div>` : ""}
          ${item.finPeriodo ? `<div class="row highlight">✅ Fin del periodo</div>` : ""}
          
          <div class="row">🌊 Flujo: ${item.flujo || "-"}</div>
          <div class="row">🤕 Síntomas: ${item.sintomas || "-"}</div>
          <div class="row">💧 Flujo posterior: ${item.flujoPosterior || "-"}</div>
          <div class="row">👃 Olor raro: ${item.olorRaro || "-"}</div>
          <div class="row">🤢 Náuseas: ${item.nauseas ? "Sí" : "No"}</div>
          ${item.inicioPastillas ? `<div class="row">🚀 Inicio de pastillas</div>` : ""}
          <div class="row">💊 Pastilla: ${item.pastillas ? "Sí" : "No"}</div>
          <div class="row">❤️ Relación: ${item.relaciones ? "Sí" : "No"}</div>
          <div class="notes">📝 ${item.notas || "Sin notas registradas"}</div>
        </div>
      `;
    });

    content += `
      </body>
      </html>
    `;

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
