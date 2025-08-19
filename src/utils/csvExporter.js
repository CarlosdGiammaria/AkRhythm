import Papa from "papaparse";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";

export default async function exportCSV(data) {
  try {
    // 1. Generar CSV
    const csv = Papa.unparse(data);

    // 2. Guardar archivo en el sandbox de la app
    const path = FileSystem.documentDirectory + "resumen_mensual.csv";
    await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 });

    // 3. Compartir archivo si es posible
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
