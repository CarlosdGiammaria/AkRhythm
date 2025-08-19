import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";

export default async function generatePDF(data) {
  try {
    let content = "<h1>Resumen Mensual</h1>";

    data.forEach((item) => {
      content += `
        <p>
          <b>${item.date}</b><br/>
          Flujo: ${item.flujo}<br/>
          Síntomas: ${item.sintomas}<br/>
          Notas: ${item.notas}<br/>
          Pastilla: ${item.pastillas ? "Sí" : "No"}<br/>
          Relación: ${item.relaciones ? "Sí" : "No"}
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
