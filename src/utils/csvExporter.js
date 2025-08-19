import Papa from "papaparse";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";

export default async function exportCSV(data) {
  try {
    // 🔹 Preparar datos con todos los campos
    const formatted = data.map((item) => ({
      Fecha: item.date,
      "Inicio Periodo": item.inicioPeriodo ? "Sí" : "No",
      "Fin Periodo": item.finPeriodo ? "Sí" : "No",
      Flujo: item.flujo || "",
      Síntomas: item.sintomas || "",
      "Flujo Posterior": item.flujoPosterior || "",
      "Olor Raro": item.olorRaro || "",
      Náuseas: item.nauseas ? "Sí" : "No",
      Notas: item.notas || "",
      Pastillas: item.pastillas ? "Sí" : "No",
      Relaciones: item.relaciones ? "Sí" : "No",
    }));

    // 🔹 Convertir a CSV
    const csv = Papa.unparse(formatted);

    // 🔹 Guardar archivo
    const path = FileSystem.documentDirectory + "resumen_mensual.csv";
    await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 });

    // 🔹 Compartir archivo
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(path);
    } else {
      Alert.alert("CSV generado", "Guardado en: " + path);
    }
  } catch (error) {
    console.error("Error al exportar CSV:", error);
    Alert.alert("Error", "No se pudo generar el archivo CSV");
  }
}
